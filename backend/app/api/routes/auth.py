import base64
import json
from typing import Literal

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from pydantic import BaseModel, EmailStr
from supabase import create_client
from supabase.lib.client_options import ClientOptions

from app.api.routes.study_notes import (
    STUDY_DAY_VIDEO_BUCKET,
    STUDY_NOTES_IMAGE_BUCKET,
    _extract_storage_path,
)
from app.core.auth import get_current_user
from app.core.config import settings
from app.core.database import supabase_admin
from app.services import (
    avatar_service,
    learning_languages,
    login_events_service,
    otp_service,
)
from app.services.auth_users import list_all_auth_users

router = APIRouter()

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    display_name: str
    username: str | None = None
    native_lang: str | None = "tr"
    learning_lang: str | None = "en"
    # Coklu dil kaydi (Kullanici Madde 2): verilirse learning_lang yerine
    # bu liste kullanilir, ilk eleman aktif dil olur. Verilmezse eski
    # tek-dil davranisiyla geriye donuk uyumlu kalinir.
    learning_langs: list[str] | None = None
    # Referans/Davet Programi (V2 oncelik #8, 12 Eylul 2026) -- opsiyonel,
    # baska bir kullanicinin profiles.referral_code degeri. Gecerliyse
    # register() sonunda referrals tablosuna 'pending' bir satir yazilir;
    # gecersiz/bos ise sessizce yoksayilir (kayit asla bu yuzden basarisiz
    # OLMAZ, bkz. asagidaki try/except).
    referral_code: str | None = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class AppleSignInRequest(BaseModel):
    id_token: str
    full_name: str | None = None

class GoogleSignInRequest(BaseModel):
    id_token: str

class VerifyOtpRequest(BaseModel):
    email: EmailStr
    code: str
    purpose: Literal["login", "register", "reset_password"]

class ResendOtpRequest(BaseModel):
    email: EmailStr
    purpose: Literal["login", "register", "reset_password"]

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    code: str
    new_password: str

class ProfileUpdate(BaseModel):
    display_name: str | None = None
    daily_goal: int | None = None
    native_lang: str | None = None
    learning_lang: str | None = None
    username: str | None = None
    email: EmailStr | None = None
    password: str | None = None

def _friendly_auth_error(msg: str) -> str:
    low = msg.lower()
    if "already" in low or "registered" in low or "exists" in low:
        return "Bu e-posta zaten kayıtlı."
    if "password" in low and "weak" in low:
        return "Şifre çok zayıf, en az 6 karakter girin."
    if "invalid" in low and "email" in low:
        return "Geçersiz e-posta adresi."
    return "Kayıt başarısız. Lütfen bilgilerinizi kontrol edin."

def _new_stateless_auth_client():
    """
    Oturum tutmayan, arka planda token yenilemeyen geçici anon client.
    KRİTİK: supabase-py varsayılan olarak auto_refresh_token=True ile gelir;
    sign_in/refresh_session sonrası client arka planda kullanıcının refresh
    token'ını kendi kendine yenilemeye devam eder. Supabase'de refresh token
    rotation açık olduğundan bu, telefondaki token'ı "kullanılmış" yapar ve
    bir sonraki yenilemede refresh_token_already_used ile TÜM oturum iptal
    edilir (kullanıcı uygulamayı kapatıp açınca giriş ekranına düşer).
    """
    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_ANON_KEY,
        options=ClientOptions(auto_refresh_token=False, persist_session=False),
    )

def _bootstrap_session(email: str, password: str):
    """
    Kullanıcı için bir Supabase session (access/refresh token) bootstraplar.
    KRİTİK: Bunun için supabase_admin (service_role client) DEĞİL, anon key ile
    yeni ve ayrı bir client kullanılır. supabase-py'de aynı client örneği
    üzerinde .auth.sign_in_with_password() çağırmak, o client'ın sonraki
    .table() isteklerinin service_role yerine giriş yapan kullanıcının JWT'siyle
    gönderilmesine sebep oluyor (client'ın paylaşılan oturum durumu değişiyor).
    supabase_admin uygulama boyunca paylaşılan tek bir global client olduğu için
    bunu asla mutasyona uğratmamak gerekiyor — aksi halde otp_codes gibi
    service_role'e özel tablolara yazarken RLS ihlali (42501) alınıyor.
    """
    temp_client = _new_stateless_auth_client()
    result = temp_client.auth.sign_in_with_password({"email": email, "password": password})
    if not result.session:
        return None, None
    return result.session.access_token, result.session.refresh_token

def _decode_jwt_payload(token: str) -> dict:
    """JWT'nin payload kısmını (doğrulama yapmadan) çözer — imzayı kontrol etmeye
    gerek yok çünkü bu token'ı zaten kendi Supabase Auth'umuz üretti."""
    try:
        payload_b64 = token.split(".")[1]
        padded = payload_b64 + "=" * (-len(payload_b64) % 4)
        return json.loads(base64.urlsafe_b64decode(padded))
    except Exception:
        return {}

def _client_platform(request: Request) -> str:
    """Istemcinin gonderdigi X-Client-Platform header'ini (web/ios/android)
    okur ve login_events_service.normalize_platform ile guvenli bir degere
    indirger (eksik/taninmayan durumda 'web')."""
    return login_events_service.normalize_platform(request.headers.get("x-client-platform"))

def _find_auth_user_by_email(email: str):
    """
    supabase-py'nin admin API'sinde get_user_by_email doğrudan yok — bu yüzden
    list_users() ile tüm kullanıcılar çekilip e-postaya göre eşleştiriliyor.
    Kullanıcı sayısı arttıkça bu maliyetli hale gelebilir; ileride Supabase'in
    sayfalama/filtre destekleyen bir yöntemi çıkarsa buraya taşınmalı.
    """
    email = email.strip().lower()
    for u in list_all_auth_users():
        if (u.email or "").strip().lower() == email:
            return u
    return None

@router.post("/register", status_code=201)
async def register(req: RegisterRequest, request: Request):
    try:
        # KRİTİK: sign_up da supabase_admin ÜZERİNDE çağrılırsa (autoconfirm açık
        # olduğu için sign_up doğrudan bir session döndürüyor) supabase_admin'in
        # paylaşılan oturumu yine kirlenir — bu yüzden sign_up de ayrı bir
        # (anon key'li) temp client ile yapılıyor, supabase_admin sadece
        # .table() işlemleri için service_role olarak temiz kalıyor.
        temp_client = _new_stateless_auth_client()

        user_id: str
        access_token: str | None = None
        refresh_token: str | None = None

        try:
            result = temp_client.auth.sign_up({
                "email": req.email,
                "password": req.password,
                "options": {"data": {
                    "display_name": req.display_name,
                    "username": req.username or req.email.split("@")[0],
                }}
            })
            if result.user is None:
                raise HTTPException(status_code=400, detail="Bu e-posta zaten kayıtlı.")
            user_id = result.user.id
            if result.session:
                access_token = result.session.access_token
                refresh_token = result.session.refresh_token
        except HTTPException:
            raise
        except Exception as e:
            # ÖNEMLİ (31 Ağustos 2026 — gerçek kullanıcı raporu): Supabase, "bu
            # e-posta zaten kayıtlı" hatasını hem GERÇEKTEN tamamlanmış bir kayıt
            # için, hem de YARIDA KALMIŞ bir kayıt için (auth.users'ta oluşturuldu
            # ama kullanıcı ağ kopması/uygulama kapanması yüzünden OTP ekranını
            # hiç göremedi) aynı şekilde fırlatıyor. İkinci durumda kullanıcı
            # için bu GERÇEKTEN ilk denemesidir — bir daha "zaten kayıtlı" deyip
            # engellemek yerine, hiç doğrulanmamış bu hesabı devam ettiriyoruz:
            # parolayı (yeniden) ayarlayıp yeni bir OTP gönderiyoruz. Sadece bu
            # email+purpose için daha önce GERÇEKTEN doğrulanmış (verified=True)
            # bir OTP kaydı varsa gerçek bir çakışma olduğunu kabul ediyoruz.
            msg = str(e).lower()
            if not ("already" in msg or "registered" in msg or "exists" in msg):
                raise HTTPException(status_code=400, detail=_friendly_auth_error(str(e)))

            existing = _find_auth_user_by_email(req.email)
            if not existing or otp_service.has_ever_verified(req.email, "register"):
                raise HTTPException(status_code=400, detail="Bu e-posta zaten kayıtlı.")

            supabase_admin.auth.admin.update_user_by_id(existing.id, {"password": req.password})
            user_id = existing.id

        # Dil tercihlerini profiles'a yaz (trigger sadece id/display_name/username ekliyor)
        try:
            supabase_admin.table("profiles").upsert({
                "id": user_id,
                "display_name": req.display_name,
                "native_lang": req.native_lang or "tr",
                "learning_lang": req.learning_lang or "en",
                "username": req.username or req.email.split("@")[0],
                "signup_platform": _client_platform(request),
            }).execute()
        except Exception as e:
            print(f"REGISTER profile update warning: {e}")

        # Referans/Davet Programı (V2 öncelik #8): davet eden kullanıcıyı
        # bul ve referrals'a 'pending' bir kayıt aç. ÖDÜL BURADA VERİLMEZ —
        # sadece bağlantı kaydedilir; asıl ödül (XP + Premium, davet edilen
        # 3 günlük seriye ulaşınca) process_referral_rewards.py'nin ayrı,
        # periyodik çalışmasıyla verilir (bkz. o script'in docstring'i —
        # kötüye kullanımı zorlaştırmak için bilinçli bir gecikme).
        # Geçersiz kod / kendine referans / zaten bağlı (UNIQUE(referred_id))
        # gibi durumlar sessizce yoksayılır — kayıt asla bu yüzden
        # başarısız olmaz.
        if req.referral_code and req.referral_code.strip():
            try:
                code = req.referral_code.strip().upper()
                referrer = (
                    supabase_admin.table("profiles")
                    .select("id")
                    .eq("referral_code", code)
                    .limit(1)
                    .execute()
                    .data
                )
                if referrer and referrer[0]["id"] != user_id:
                    supabase_admin.table("referrals").insert({
                        "referrer_id": referrer[0]["id"],
                        "referred_id": user_id,
                        "referral_code_used": code,
                    }).execute()
            except Exception as e:
                print(f"REGISTER referral link warning: {e}")

        # Çoklu öğrenme dili (Kullanıcı Madde 2): user_learning_languages'a ekle.
        # req.learning_langs verilmişse hepsi eklenir (ilki aktif olur); verilmemişse
        # eski tek-dil davranışıyla geriye dönük uyumlu olarak sadece
        # req.learning_lang eklenir.
        try:
            langs = req.learning_langs or [req.learning_lang or "en"]
            langs = list(dict.fromkeys([l for l in langs if l]))  # sıralı de-dupe
            for i, lang in enumerate(langs):
                await learning_languages.add_language(user_id, lang, make_active=(i == 0))
        except Exception as e:
            print(f"REGISTER learning_languages warning: {e}")

        # sign_up autoconfirm açıkken zaten bir session döndürüyor — genelde
        # ayrıca sign_in yapmaya gerek yok, ama garanti olsun diye session yoksa
        # (ör. autoconfirm kapalıysa, ya da yarıda-kalmış-kayıt devam ettirme
        # yolundaysak) ayrı bir temp client ile fallback deneniyor.
        if not access_token:
            try:
                access_token, refresh_token = _bootstrap_session(req.email, req.password)
            except Exception as e:
                print(f"REGISTER session bootstrap warning: {e}")
                access_token, refresh_token = None, None

        otp_service.create_otp(
            email=req.email,
            purpose="register",
            access_token=access_token,
            refresh_token=refresh_token,
        )

        return {
            "pending": True,
            "email": req.email,
            "purpose": "register",
            "message": "Kayıt başarılı. Doğrulama kodu e-postana gönderildi.",
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"REGISTER ERROR: {e}")
        raise HTTPException(status_code=400, detail=_friendly_auth_error(str(e)))

@router.post("/login")
async def login(req: LoginRequest, request: Request):
    # ADIM 1 -- parola dogrulama. Burada atilan HER hata gercekten "email/sifre
    # hatali" anlamina gelir, 401 dogru.
    try:
        access_token, refresh_token = _bootstrap_session(req.email, req.password)
    except Exception as e:
        print(f"LOGIN bootstrap_session ERROR: {e}")
        raise HTTPException(status_code=401, detail="Email veya şifre hatalı.")

    if not access_token:
        raise HTTPException(status_code=401, detail="Email veya şifre hatalı.")

    # ADIM 2 -- parola ZATEN dogrulandi. KOK NEDEN (4 Ekim 2026, Behcet'in kendi
    # giris raporu): bu asamadan sonraki kod (has_ever_verified/create_otp,
    # otp_codes tablosuna yazan .table() cagrilari) ESKIDEN AYNI genis
    # except'in icindeydi -- Railway<->Supabase arasinda gecici bir baglanti/
    # RLS hatasi olustugunda (bkz. otp_service.create_otp'daki ayrintili not)
    # bu YUKARI firliyor ve kullaniciya YANLIS bicimde "Email veya sifre
    # hatali" gosteriliyordu, oysa sifre dogruydu ve sorun sunucu tarafindaydi.
    # Artik bu adimdaki hatalar AYRI, dogru bir mesajla raporlaniyor.
    try:
        # KULLANICI İSTEĞİ (7 Eylül 2026): "otp sadece üye olurken gelsin,
        # üye olduktan sonra uygulamaya ilk kez girerken otp gelsin, bundan
        # sonra ... her seferinde olması user'ları soğutuyor" — Instagram/X/
        # Duolingo gibi OTP artık sadece kayıt + kayıttan sonraki İLK girişte
        # isteniyor. Bu email için daha önce en az bir kez login-purpose OTP
        # başarıyla doğrulanmışsa (yani bu ilk giriş değilse) OTP adımı
        # tamamen atlanıyor, token'lar doğrudan (verify-otp ile aynı response
        # şekliyle) dönüyor.
        if otp_service.has_ever_verified(req.email, "login"):
            payload = _decode_jwt_payload(access_token)
            user_payload = {
                "id": payload.get("sub", ""),
                "email": payload.get("email", req.email),
                "display_name": (payload.get("user_metadata") or {}).get("display_name", ""),
            }
            login_events_service.log_login_event(payload.get("sub", ""), _client_platform(request))
            return {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "user": user_payload,
            }

        otp_service.create_otp(
            email=req.email,
            purpose="login",
            access_token=access_token,
            refresh_token=refresh_token,
        )

        return {
            "pending": True,
            "email": req.email,
            "purpose": "login",
            "message": "Doğrulama kodu e-postana gönderildi.",
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"LOGIN post-auth ERROR: {e}")
        raise HTTPException(
            status_code=503,
            detail="Giriş doğrulandı ama sunucuda geçici bir sorun oluştu. Lütfen birkaç saniye sonra tekrar deneyin.",
        )

@router.post("/apple")
async def apple_sign_in(req: AppleSignInRequest, request: Request):
    """
    Apple ile Giris (native, expo-apple-authentication). Supabase Auth'un
    yerlesik Apple saglayicisi kullaniliyor: sign_in_with_id_token, Apple'in
    JWKS'ine karsi imzayi sunucu tarafinda (Supabase GoTrue) dogruluyor. Ayni
    e-posta ile onceden sifreyle kayitli bir hesap varsa (e-posta iki tarafta
    da dogrulanmissa) otomatik olarak AYNI hesaba baglaniyor -- Bilal'in geri
    bildirimi (7 Eylul 2026 WhatsApp): "Apple hesabi uzerinde tutma, Game
    Center gibi otomatik tanima" tam olarak bu davranis. OTP adimi YOK: Apple'in
    kendi Face ID/Touch ID dogrulamasi zaten guclu bir kimlik dogrulama.
    """
    try:
        temp_client = _new_stateless_auth_client()
        result = temp_client.auth.sign_in_with_id_token({
            "provider": "apple",
            "token": req.id_token,
        })
        if not result.session or not result.user:
            raise HTTPException(status_code=401, detail="Apple ile giris dogrulanamadi.")

        access_token = result.session.access_token
        refresh_token = result.session.refresh_token
        user_id = result.user.id
        email = result.user.email or ""

        # Ilk giriste (trigger sadece id/display_name ekliyor -- bkz.
        # public.handle_new_user) profili register akisiyla ayni varsayilanlarla
        # tamamla: username hala bossa bu, bu kullanicinin ilk Apple girisidir.
        try:
            profile = (
                supabase_admin.table("profiles").select("username").eq("id", user_id).single().execute()
            )
            if not (profile.data or {}).get("username"):
                display_name = (req.full_name or "").strip() or (email.split("@")[0] if email else "Kullanıcı")
                base_username = (email.split("@")[0] if email else user_id[:8]) or user_id[:8]
                username = base_username
                try:
                    supabase_admin.table("profiles").update({
                        "display_name": display_name,
                        "username": username,
                        "signup_platform": _client_platform(request),
                    }).eq("id", user_id).execute()
                except Exception:
                    # username cakismasi -- kullanici id'sinin bir parcasiyla benzersizlestir
                    username = f"{base_username}{user_id[:6]}"
                    supabase_admin.table("profiles").update({
                        "display_name": display_name,
                        "username": username,
                        "signup_platform": _client_platform(request),
                    }).eq("id", user_id).execute()
                try:
                    await learning_languages.add_language(user_id, "en", make_active=True)
                except Exception as e:
                    print(f"APPLE_SIGNIN learning_languages warning: {e}")
        except Exception as e:
            print(f"APPLE_SIGNIN profile bootstrap warning: {e}")

        payload = _decode_jwt_payload(access_token)
        user_payload = {
            "id": payload.get("sub", user_id),
            "email": payload.get("email", email),
            "display_name": (payload.get("user_metadata") or {}).get("display_name", ""),
        }
        login_events_service.log_login_event(user_id, _client_platform(request))
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": user_payload,
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"APPLE_SIGNIN ERROR: {e}")
        raise HTTPException(status_code=401, detail="Apple ile giris basarisiz. Lutfen tekrar deneyin.")

@router.post("/google")
async def google_sign_in(req: GoogleSignInRequest, request: Request):
    """
    Google ile Giris (web, Google Identity Services). apple_sign_in ile
    BIREBIR AYNI desen: Supabase Auth'un yerlesik Google saglayicisi
    kullaniliyor (sign_in_with_id_token), Google'in JWKS'ine karsi imzayi
    sunucu tarafinda (Supabase GoTrue) dogruluyor. Apple'dan farkli olarak ad
    bilgisi (full_name) ayrica istemciden istenmiyor -- Google'in id_token'i
    standart OIDC claim'lerini (name, email) her seferinde icerir, Supabase
    bunu user_metadata'ya otomatik yaziyor, ilk profil bootstrap'inda oradan
    okunuyor. OTP adimi YOK: Google'in kendi hesap dogrulamasi zaten guclu
    bir kimlik dogrulama (Apple sign_in ile ayni gerekce).
    """
    try:
        temp_client = _new_stateless_auth_client()
        result = temp_client.auth.sign_in_with_id_token({
            "provider": "google",
            "token": req.id_token,
        })
        if not result.session or not result.user:
            raise HTTPException(status_code=401, detail="Google ile giris dogrulanamadi.")

        access_token = result.session.access_token
        refresh_token = result.session.refresh_token
        user_id = result.user.id
        email = result.user.email or ""
        google_metadata = result.user.user_metadata or {}
        full_name = (google_metadata.get("full_name") or google_metadata.get("name") or "").strip()

        # Ilk giriste (trigger sadece id/display_name ekliyor -- bkz.
        # public.handle_new_user) profili register akisiyla ayni varsayilanlarla
        # tamamla: username hala bossa bu, bu kullanicinin ilk Google girisidir.
        try:
            profile = (
                supabase_admin.table("profiles").select("username").eq("id", user_id).single().execute()
            )
            if not (profile.data or {}).get("username"):
                display_name = full_name or (email.split("@")[0] if email else "Kullanıcı")
                base_username = (email.split("@")[0] if email else user_id[:8]) or user_id[:8]
                username = base_username
                try:
                    supabase_admin.table("profiles").update({
                        "display_name": display_name,
                        "username": username,
                        "signup_platform": _client_platform(request),
                    }).eq("id", user_id).execute()
                except Exception:
                    # username cakismasi -- kullanici id'sinin bir parcasiyla benzersizlestir
                    username = f"{base_username}{user_id[:6]}"
                    supabase_admin.table("profiles").update({
                        "display_name": display_name,
                        "username": username,
                        "signup_platform": _client_platform(request),
                    }).eq("id", user_id).execute()
                try:
                    await learning_languages.add_language(user_id, "en", make_active=True)
                except Exception as e:
                    print(f"GOOGLE_SIGNIN learning_languages warning: {e}")
        except Exception as e:
            print(f"GOOGLE_SIGNIN profile bootstrap warning: {e}")

        payload = _decode_jwt_payload(access_token)
        user_payload = {
            "id": payload.get("sub", user_id),
            "email": payload.get("email", email),
            "display_name": (payload.get("user_metadata") or {}).get("display_name", ""),
        }
        login_events_service.log_login_event(user_id, _client_platform(request))
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": user_payload,
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"GOOGLE_SIGNIN ERROR: {e}")
        raise HTTPException(status_code=401, detail="Google ile giris basarisiz. Lutfen tekrar deneyin.")

@router.post("/verify-otp")
async def verify_otp(req: VerifyOtpRequest, request: Request):
    row = otp_service.verify_otp(email=req.email, purpose=req.purpose, code=req.code)

    access_token = row.get("session_access_token")
    refresh_token = row.get("session_refresh_token")
    if not access_token:
        raise HTTPException(
            status_code=500,
            detail="Oturum oluşturulamadı, lütfen tekrar giriş/kayıt yapmayı deneyin.",
        )

    # NOT: Burada bilerek supabase_admin.auth.get_user() KULLANILMIYOR — o çağrı da
    # supabase_admin'in paylaşılan oturumunu kirletirdi. Kullanıcı bilgisi, zaten
    # sahip olduğumuz taze JWT'nin payload'ından doğrudan okunuyor.
    payload = _decode_jwt_payload(access_token)
    user_payload = {
        "id": payload.get("sub", ""),
        "email": payload.get("email", row.get("email", req.email)),
        "display_name": (payload.get("user_metadata") or {}).get("display_name", ""),
    }

    if req.purpose in ("login", "register"):
        login_events_service.log_login_event(payload.get("sub", ""), _client_platform(request))

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "user": user_payload,
    }

@router.post("/resend-otp")
async def resend_otp(req: ResendOtpRequest):
    otp_service.resend_otp(email=req.email, purpose=req.purpose)
    return {"message": "Kod tekrar gönderildi."}

@router.post("/forgot-password")
async def forgot_password(req: ForgotPasswordRequest):
    """
    Şifre sıfırlama kodu gönderir.
    GÜVENLİK: Kullanıcı numaralandırmasını (bu e-posta kayıtlı mı değil mi
    öğrenilmesini) önlemek için, e-posta sistemde olsun ya da olmasın her zaman
    aynı genel mesaj döner. Kod sadece gerçekten eşleşen bir kullanıcı varsa
    üretilip gönderilir.
    """
    email = req.email.strip().lower()

    # KOK NEDEN (4 Ekim 2026 -- Rukiye'nin sifre sifirlama kodunun hic
    # gelmemesi raporu): _find_auth_user_by_email TUM kullanicilari sayfalayarak
    # ceken pahali bir GoTrue admin cagrisi (list_all_auth_users); Railway<->
    # Supabase arasinda gecici bir "Thread killed by timeout manager" turu
    # hatada BIR SEFERLIK basarisiz olabiliyor. Eskiden bu durumda user=None'a
    # dusup OTP HIC URETILMIYORDU ama endpoint yine de ayni basarili mesaji
    # donuyordu -- kullaniciya gore kod "gonderilmis" ama aslinda hic
    # olusturulmamisti. Simdi bir kez kisa gecikmeyle tekrar deniyoruz.
    user = None
    for attempt in range(2):
        try:
            user = _find_auth_user_by_email(email)
            break
        except Exception as e:
            print(f"FORGOT_PASSWORD lookup error (attempt {attempt + 1}/2): {e}")
            if attempt == 0:
                import asyncio as _asyncio
                await _asyncio.sleep(0.6)

    if user is not None:
        try:
            otp_service.create_otp(email=email, purpose="reset_password")
        except HTTPException as e:
            # otp_service.create_otp artik kendi ici 1 kez retry ediyor ve
            # basarisizlikta notification_log'a 'failed' yaziyor (bkz. o
            # dosyadaki not) -- burada ekstra olarak sadece Railway log'una
            # dusuyoruz, kullaniciya yine guvenlik geregi genel mesaj donuyor.
            print(f"FORGOT_PASSWORD create_otp error: {e.detail}")
        except Exception as e:
            print(f"FORGOT_PASSWORD create_otp error: {e}")

    return {
        "message": "Bu e-posta sistemde kayıtlıysa, şifre sıfırlama kodu gönderildi.",
    }

@router.post("/reset-password")
async def reset_password(req: ResetPasswordRequest):
    if len(req.new_password) < 6:
        raise HTTPException(status_code=400, detail="Şifre en az 6 karakter olmalı.")

    email = req.email.strip().lower()

    # Kod yanlışsa / süresi dolmuşsa burada HTTPException fırlatılır.
    otp_service.verify_otp(email=email, purpose="reset_password", code=req.code)

    try:
        user = _find_auth_user_by_email(email)
    except Exception as e:
        print(f"RESET_PASSWORD lookup error: {e}")
        user = None

    if user is None:
        raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı.")

    try:
        supabase_admin.auth.admin.update_user_by_id(user.id, {"password": req.new_password})
    except Exception as e:
        print(f"RESET_PASSWORD update error: {e}")
        raise HTTPException(status_code=500, detail="Şifre güncellenemedi, lütfen tekrar deneyin.")

    return {"message": "Şifren başarıyla güncellendi. Şimdi giriş yapabilirsin."}

class RefreshTokenRequest(BaseModel):
    refresh_token: str

@router.post("/refresh")
async def refresh_token(req: RefreshTokenRequest):
    """
    Access token suresi dolduğunda (Supabase varsayılanı: 1 saat) mobil/web
    istemcilerin kullanıcıyı tekrar şifre girmeye zorlamadan oturumu
    yenilemesi icin (bkz. mobile/src/api/client.ts response interceptor).
    Supabase refresh token rotation'ı acık olduğundan donen yeni
    refresh_token de MUTLAKA istemci tarafında saklanmalı -- eski
    refresh_token tek kullanımlık, bir daha kullanılamaz.
    """
    try:
        # supabase_admin (paylaşılan global client) KULLANILMAZ: oturumu üstüne
        # alır ve arka planda yenilemeye devam edip kullanıcının token'ını bozar.
        temp_client = _new_stateless_auth_client()
        result = temp_client.auth.refresh_session(req.refresh_token)
        if not result.session:
            raise HTTPException(status_code=401, detail="Token yenilenemedi.")
        return {
            "access_token": result.session.access_token,
            "refresh_token": result.session.refresh_token,
        }
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Token yenilenemedi.")

@router.get("/me")
async def get_me(current_user=Depends(get_current_user)):
    try:
        profile = (
            supabase_admin.table("profiles")
            .select("*")
            .eq("id", current_user.id)
            .single()
            .execute()
        )
        data = profile.data or {}
        langs = await learning_languages.list_languages(current_user.id)
        return {
            "id": current_user.id,
            "email": current_user.email,
            "display_name": data.get("display_name", ""),
            "username": data.get("username", ""),
            "role": data.get("role", "user"),
            "daily_goal": data.get("daily_goal", 5),
            "native_lang": data.get("native_lang", "tr"),
            "learning_lang": data.get("learning_lang", "en"),
            "learning_langs": [l["learning_lang"] for l in langs],
            # Madde 1d — RBAC: 'admin_readonly' de admin paneline girebilir
            # (salt-okunur), sadece mutasyon endpoint'leri 'admin' ister.
            "is_admin": data.get("role") in ("admin", "admin_readonly"),
            "created_at": data.get("created_at", ""),
            "is_premium": data.get("is_premium", False),
            "premium_until": data.get("premium_until"),
            "premium_tier": data.get("premium_tier"),
            "referral_code": data.get("referral_code"),
            "avatar_url": data.get("avatar_url"),
        }
    except Exception as e:
        print(f"GET_ME ERROR: {e}")
        raise HTTPException(status_code=500, detail="Profil alınamadı.")

@router.delete("/account", status_code=204)
async def delete_account(current_user=Depends(get_current_user)):
    """
    Hesabı ve tüm ilişkili verileri kalıcı olarak siler — geri alınamaz.
    Google Play (Veri güvenliği beyanı) ve Apple hesap silme politikaları bunu
    zorunlu kılıyor; mobil/web istemciler kendi onay ekranını göstermeli
    (bkz. mobile/src/app/(app)/profile.tsx handleDeleteAccount).

    Silme SIRASI kritik: profiles.id -> auth.users.id dahil çoğu tablo
    ON DELETE CASCADE ile bağlı (bkz. supabase/migrations), bu yüzden
    supabase_admin.auth.admin.delete_user() çağrısı onları otomatik temizler.
    Ama game_sessions.user_id, user_badges.user_id ve xp_events.user_id
    kasıtlı olarak ON DELETE NO ACTION (silme SIRASINDA/sonrasında bu
    tablolara elle dokunulmadan auth kullanıcısı silinirse "foreign key
    violation" ile YARIDA KESİLİR) — bu yüzden bunlar ve onlara bağlı
    game_attempts satırları burada elle, auth kullanıcısı silinmeden ÖNCE
    temizleniyor. Detaylı FK haritası için: Supabase MCP ile
    `pg_constraint` sorgusu (bu endpoint yazılırken bizzat çalıştırıldı).
    """
    uid = current_user.id
    try:
        session_ids = [
            row["id"]
            for row in (
                supabase_admin.table("game_sessions").select("id").eq("user_id", uid).execute().data or []
            )
        ]
        word_ids = [
            row["id"]
            for row in (
                supabase_admin.table("words").select("id").eq("user_id", uid).execute().data or []
            )
        ]
        # game_attempts.session_id / word_id de NO ACTION — game_sessions/words
        # silinmeden önce bunlar temizlenmeli.
        if session_ids:
            supabase_admin.table("game_attempts").delete().in_("session_id", session_ids).execute()
        if word_ids:
            supabase_admin.table("game_attempts").delete().in_("word_id", word_ids).execute()

        supabase_admin.table("game_sessions").delete().eq("user_id", uid).execute()
        supabase_admin.table("user_badges").delete().eq("user_id", uid).execute()
        supabase_admin.table("xp_events").delete().eq("user_id", uid).execute()

        # Kullanıcı isteği (16 Eylül 2026): günlük üyelik bildirimi (bkz.
        # notify_membership_changes.py) için, auth.users satırı kalıcı
        # silinmeden HEMEN ÖNCE e-posta/isim account_deletions'a arşivleniyor
        # (bkz. migration 074) — best-effort, hata silme işlemini durdurmasın.
        try:
            display_name = (
                supabase_admin.table("profiles").select("display_name").eq("id", uid).single().execute().data or {}
            ).get("display_name")
            supabase_admin.table("account_deletions").insert(
                {
                    "user_id": uid,
                    "email": current_user.email,
                    "display_name": display_name,
                    "deleted_by": "self",
                }
            ).execute()
        except Exception as e:
            print(f"ACCOUNT_DELETIONS LOG WARNING (user={uid}): {e}")

        # Geri kalan her şey (profiles ve ondan cascade olan blocks, follows,
        # friendships, conversations+messages, daily_progress, notifications,
        # study_schedule, study_sessions+quiz_results, subscriptions,
        # user_learning_languages, words, reports) + doğrudan auth.users'a
        # bağlı schedule_templates/push_tokens burada otomatik silinir.
        avatar_service.remove_files(uid)
        supabase_admin.auth.admin.delete_user(uid)
    except HTTPException:
        raise
    except Exception as e:
        print(f"DELETE_ACCOUNT ERROR (user={uid}): {e}")
        raise HTTPException(
            status_code=500,
            detail="Hesap silinemedi, lütfen tekrar deneyin ya da destek ile iletişime geçin.",
        )


@router.post("/reset-progress", status_code=200)
async def reset_progress(current_user=Depends(get_current_user)):
    """
    Kullanici istegi (3 Kasim 2026): Profil sayfasindan "Tum Verilerimi
    Sifirla" -- hesabi SILMEZ (delete_account'un aksine), sadece ogrenme
    ilerlemesini varsayilana dondurur: kelime havuzu (words), seviye
    (user_learning_languages.current_level/placement_level/target_level +
    user_level_history + profiles.total_xp/level), calisma programi
    (study_programs + study_roadmap_weeks + schedule_day_completions +
    topic_practice_attempts), calisma notlari (study_notes + gorselleri +
    study_day_videos + videolari) ve bunlarin dayandigi oyun/sinav gecmisi
    (game_sessions/game_attempts/user_badges/xp_events/exam_sessions/
    exam_attempts).

    KORUNUR: kimlik (display_name/username/email), hangi dilleri
    ogrendigi/aktif dili (user_learning_languages SATIRLARI silinmiyor,
    sadece seviye alanlari sifirlaniyor), abonelik (subscriptions/
    is_premium), sosyal veriler (arkadaslik/takip/engel/mesaj),
    bildirimler, push token'lari -- bunlar "ilerleme" degil, hesabin
    kendisiyle ilgili.

    Silme SIRASI delete_account/admin.py::_purge_user_dependent_rows ile
    AYNI gerekce: game_attempts (session_id/word_id FK, NO ACTION) once,
    sonra game_sessions/words.
    """
    uid = current_user.id
    try:
        # 1) Oyun gecmisi + rozetler + XP olaylari (kelime havuzu VE
        #    seviyenin dayandigi veri -- bkz. level_assessment_service.py)
        session_ids = [
            r["id"]
            for r in (
                supabase_admin.table("game_sessions").select("id").eq("user_id", uid).execute().data or []
            )
        ]
        word_ids = [
            r["id"]
            for r in (
                supabase_admin.table("words").select("id").eq("user_id", uid).execute().data or []
            )
        ]
        if session_ids:
            supabase_admin.table("game_attempts").delete().in_("session_id", session_ids).execute()
            supabase_admin.table("challenges").delete().in_("challenger_session_id", session_ids).execute()
            supabase_admin.table("challenges").delete().in_("challenged_session_id", session_ids).execute()
        if word_ids:
            supabase_admin.table("game_attempts").delete().in_("word_id", word_ids).execute()
        supabase_admin.table("challenges").delete().eq("challenger_id", uid).execute()
        supabase_admin.table("challenges").delete().eq("challenged_id", uid).execute()
        supabase_admin.table("game_sessions").delete().eq("user_id", uid).execute()
        supabase_admin.table("user_badges").delete().eq("user_id", uid).execute()
        supabase_admin.table("xp_events").delete().eq("user_id", uid).execute()

        # 2) Kelime havuzu (kisisel SRS kelime listesi)
        supabase_admin.table("words").delete().eq("user_id", uid).execute()

        # 3) Seviye (CEFR baseline/su anki/hedef) -- user_learning_languages
        #    SATIRLARI korunur (ogrenilen diller/aktif dil degismesin),
        #    sadece seviye alanlari sifirlanir.
        supabase_admin.table("user_learning_languages").update(
            {
                "current_level": None,
                "placement_level": None,
                "placement_completed_at": None,
                "placement_skipped_at": None,
                "level_last_assessed_at": None,
                "target_level": None,
                "target_level_set_at": None,
            }
        ).eq("user_id", uid).execute()
        supabase_admin.table("user_level_history").delete().eq("user_id", uid).execute()

        # 4) Oyunlastirma seviyesi (profiles.total_xp/level -- CEFR'den
        #    AYRI bir "seviye" kavrami, bkz. xp_service.py)
        supabase_admin.table("profiles").update({"total_xp": 0, "level": 1}).eq("id", uid).execute()

        # 5) Calisma programi -- hem yeni rolling program (study_program_
        #    service.py) hem Program Haritasi (schedule.py)
        supabase_admin.table("study_programs").delete().eq("user_id", uid).execute()
        supabase_admin.table("study_roadmap_weeks").delete().eq("user_id", uid).execute()
        supabase_admin.table("schedule_day_completions").delete().eq("user_id", uid).execute()
        supabase_admin.table("topic_practice_attempts").delete().eq("user_id", uid).execute()

        # 6) Calisma notlari -- once storage'daki gorsel/video dosyalari
        #    (satirlar silinmeden ONCE, URL'lere satirdan erisiliyor)
        note_rows = (
            supabase_admin.table("study_notes").select("image_urls").eq("user_id", uid).execute().data or []
        )
        for row in note_rows:
            for url in row.get("image_urls") or []:
                path = _extract_storage_path(url, STUDY_NOTES_IMAGE_BUCKET)
                if path:
                    try:
                        supabase_admin.storage.from_(STUDY_NOTES_IMAGE_BUCKET).remove([path])
                    except Exception as e:
                        print(f"RESET_PROGRESS_STUDY_NOTE_IMAGE_DELETE WARNING: {e}")
        supabase_admin.table("study_notes").delete().eq("user_id", uid).execute()

        video_rows = (
            supabase_admin.table("study_day_videos").select("video_url").eq("user_id", uid).execute().data or []
        )
        for row in video_rows:
            path = _extract_storage_path(row["video_url"], STUDY_DAY_VIDEO_BUCKET)
            if path:
                try:
                    supabase_admin.storage.from_(STUDY_DAY_VIDEO_BUCKET).remove([path])
                except Exception as e:
                    print(f"RESET_PROGRESS_STUDY_DAY_VIDEO_DELETE WARNING: {e}")
        supabase_admin.table("study_day_videos").delete().eq("user_id", uid).execute()

        # 7) Sinav gecmisi (seviye tespit + konu pratigi denemeleri) --
        #    "seviyemiz" sifirlaninca bagli sinav gecmisinin kalmasi
        #    tutarsiz olurdu (yeniden seviye tespit sinavina girebilsin).
        exam_session_ids = [
            r["id"]
            for r in (
                supabase_admin.table("exam_sessions").select("id").eq("user_id", uid).execute().data or []
            )
        ]
        if exam_session_ids:
            supabase_admin.table("exam_attempts").delete().in_("session_id", exam_session_ids).execute()
        supabase_admin.table("exam_sessions").delete().eq("user_id", uid).execute()

        return {"message": "Tüm ilerleme verilerin sıfırlandı."}
    except Exception as e:
        print(f"RESET_PROGRESS ERROR (user={uid}): {e}")
        raise HTTPException(
            status_code=500,
            detail="Sıfırlama işlemi tamamlanamadı, lütfen tekrar deneyin.",
        )


@router.post("/avatar")
async def upload_avatar(file: UploadFile = File(...), current_user=Depends(get_current_user)):
    data = await file.read(avatar_service.MAX_BYTES + 1)
    try:
        url = avatar_service.save_avatar(current_user.id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"UPLOAD_AVATAR ERROR: {e}")
        raise HTTPException(status_code=500, detail="Profil resmi yüklenemedi.")
    return {"avatar_url": url}


@router.delete("/avatar", status_code=204)
async def remove_avatar(current_user=Depends(get_current_user)):
    try:
        avatar_service.delete_avatar(current_user.id)
    except Exception as e:
        print(f"REMOVE_AVATAR ERROR: {e}")
        raise HTTPException(status_code=500, detail="Profil resmi kaldırılamadı.")


@router.patch("/profile")
async def update_profile(data: ProfileUpdate, current_user=Depends(get_current_user)):
    payload = data.model_dump(exclude_none=True)
    if not payload:
        raise HTTPException(status_code=400, detail="Güncellenecek alan yok.")

    # ── Auth tarafı: e-posta / şifre (auth.users'da tutulur) ──
    auth_update = {}
    if "email" in payload:
        auth_update["email"] = payload.pop("email")
    if "password" in payload:
        pwd = payload.pop("password")
        if len(pwd) < 6:
            raise HTTPException(status_code=400, detail="Şifre en az 6 karakter olmalı.")
        auth_update["password"] = pwd

    if auth_update:
        try:
            supabase_admin.auth.admin.update_user_by_id(current_user.id, auth_update)
        except Exception as e:
            msg = str(e).lower()
            if "already" in msg or "registered" in msg or "exists" in msg:
                raise HTTPException(status_code=409, detail="Bu e-posta zaten kullanılıyor.")
            print(f"UPDATE_PROFILE auth error: {e}")
            raise HTTPException(status_code=400, detail="E-posta / şifre güncellenemedi.")

    # ── Aktif öğrenme dili değişimi: ayrı serviste (user_learning_languages +
    # profiles.learning_lang aynası birlikte) yönetilir, genel update payload'ından
    # çıkarılıp learning_languages.set_active_language'e devredilir (Kullanıcı Madde 2) ──
    new_active_lang = payload.pop("learning_lang", None)
    if new_active_lang:
        current_native = payload.get("native_lang")
        if current_native is None:
            existing_profile = (
                supabase_admin.table("profiles")
                .select("native_lang")
                .eq("id", current_user.id)
                .single()
                .execute()
            )
            current_native = (existing_profile.data or {}).get("native_lang", "tr")
        if current_native == new_active_lang:
            raise HTTPException(status_code=400, detail="Ana dil ile öğrenme dili aynı olamaz.")
        try:
            await learning_languages.set_active_language(current_user.id, new_active_lang)
        except HTTPException:
            raise
        except Exception as e:
            print(f"UPDATE_PROFILE set_active_language error: {e}")
            raise HTTPException(status_code=500, detail="Öğrenme dili güncellenemedi.")

    # ── Profiles tablosu: display_name, username, daily_goal, ana dil ──
    if payload:
        # username benzersizlik kontrolü
        if "username" in payload:
            dup = (
                supabase_admin.table("profiles")
                .select("id")
                .eq("username", payload["username"])
                .neq("id", current_user.id)
                .execute()
            )
            if dup.data:
                raise HTTPException(status_code=409, detail="Bu kullanıcı adı alınmış.")
        try:
            supabase_admin.table("profiles").update(payload).eq("id", current_user.id).execute()
        except Exception as e:
            print(f"UPDATE_PROFILE profile error: {e}")
            raise HTTPException(status_code=500, detail="Profil güncellenemedi.")

    # Güncel profili döndür
    profile = (
        supabase_admin.table("profiles").select("*").eq("id", current_user.id).single().execute()
    )
    d = profile.data or {}
    new_email = auth_update.get("email", current_user.email)
    langs = await learning_languages.list_languages(current_user.id)
    return {
        "id": current_user.id,
        "email": new_email,
        "display_name": d.get("display_name", ""),
        "username": d.get("username", ""),
        "role": d.get("role", "user"),
        "daily_goal": d.get("daily_goal", 5),
        "native_lang": d.get("native_lang", "tr"),
        "learning_lang": d.get("learning_lang", "en"),
        "learning_langs": [l["learning_lang"] for l in langs],
        "is_admin": d.get("role") in ("admin", "admin_readonly"),
        "created_at": d.get("created_at", ""),
        "is_premium": d.get("is_premium", False),
        "premium_until": d.get("premium_until"),
        "premium_tier": d.get("premium_tier"),
        "referral_code": d.get("referral_code"),
        "avatar_url": d.get("avatar_url"),
    }
