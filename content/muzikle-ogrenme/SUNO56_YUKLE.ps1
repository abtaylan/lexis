# Suno 56 sarki: DB'ye yukle + tek commit/push. Calistir: powershell -ExecutionPolicy Bypass -File content\muzikle-ogrenme\SUNO56_YUKLE.ps1
Set-Location D:\PROJELER\lexis\lexis
python -c "import supabase" 2>$null; if ($LASTEXITCODE -ne 0) { python -m pip install supabase }
python content/muzikle-ogrenme/tools/seed_songs.py --apply
if ($LASTEXITCODE -ne 0) { Write-Host "SEED HATASI - commit atilmadi"; exit 1 }
git add content/muzikle-ogrenme
git commit -m "feat(clip): Suno 56 ingilizce sarki (hizalama, TR ceviri, bosluk oyunu, sozluk); dini temalar hold_publish"
git push
