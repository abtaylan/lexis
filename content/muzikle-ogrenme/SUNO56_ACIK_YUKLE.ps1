# Dini temali 21 sarkiyi yayina ac (DB guncelle) + commit/push
Set-Location D:\PROJELER\lexis\lexis
python content/muzikle-ogrenme/tools/seed_songs.py --apply
if ($LASTEXITCODE -ne 0) { Write-Host "HATA - commit atilmadi"; exit 1 }
git add content/muzikle-ogrenme
git commit -m "feat(clip): dini temali 21 sarki yayina acildi (sahip onayi)"
git push
