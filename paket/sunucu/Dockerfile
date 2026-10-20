# © 2026 Liva Nur Maden ve Ozden Onur Dalgic. Hat Bakım Görüntüleyici — iç ağ kapsayıcısı
# Derleme (ucak-liva klasöründen): node paket/web-kopyala.mjs paket/sunucu/www && docker build -t hat-bakim paket/sunucu
FROM nginx:1.27-alpine
LABEL org.opencontainers.image.title="Hat Bakım Görüntüleyici" \
      org.opencontainers.image.authors="Liva Nur Maden, Ozden Onur Dalgic"
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY www/ /usr/share/nginx/html/
EXPOSE 80
