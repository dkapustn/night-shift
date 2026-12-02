#!/bin/zsh
# Кадры и трейлер для сайта из материалов игры (NightShift). Запуск: tools/assets.sh [video]
set -e
cd "${0:A:h}/.."
RU="$HOME/cabbage/Ночная смена/Кадры"; EN="$HOME/cabbage/Ночная смена/Кадры EN"
TR="$HOME/cabbage/Projects/NightShift/Builds/Trailer"
out=public/img
# имя на сайте : номер кадра
typeset -A pick=(hero 02 top 01 booth 04 cams 05 board 06 him 07 scan 03 exit 11 alarm 12 lift 14 vending 16 tape 19 slot 22 note 24 forklift 26 lockers 15 flash 10 leak 17)
# кадры с надписями — по языку
text=(board scan tape note)
for name num in ${(kv)pick}; do
  for lang in ru en; do
    src=$RU; [[ $lang == en ]] && src=$EN
    if (( ${text[(Ie)$name]} )); then dst=$out/$name-$lang; else [[ $lang == en ]] && continue; dst=$out/$name; fi
    f=$(ls "$src"/$num\ * | head -1)
    for w in 1920 960; do
      sfx=""; [[ $w == 960 ]] && sfx="-s"
      [[ -f $dst$sfx.webp ]] || ffmpeg -loglevel error -y -i "$f" -vf "scale=$w:-2:flags=lanczos" -q:v 2 -f image2pipe -vcodec png - | cwebp -quiet -q 78 -o $dst$sfx.webp -- -
    done
  done
done
# обложка для соцсетей
[[ -f public/og.jpg ]] || cp "$HOME/cabbage/Projects/NightShift/Builds/Release/en/header-1500x500.png" /tmp/ns-og.png && ffmpeg -loglevel error -y -i "$(ls $RU/02\ * )" -vf "scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630" -q:v 3 public/og.jpg
if [[ $1 == video ]]; then
  for lang in ru en; do
    ffmpeg -loglevel error -y -i $TR/trailer-$lang.mp4 -c:v libx264 -preset slow -crf 25 -maxrate 4M -bufsize 8M -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k public/video/trailer-$lang.mp4
    cp $TR/trailer-$lang-phone.mp4 public/video/trailer-$lang-720.mp4
    ffmpeg -loglevel error -y -ss 29 -i $TR/trailer-$lang.mp4 -frames:v 1 -vf scale=1280:-2 -q:v 4 public/video/poster-$lang.jpg
  done
fi
ls -la $out | wc -l; du -sh public/img public/video
