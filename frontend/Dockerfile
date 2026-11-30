FROM nginx:1.27-alpine

COPY index.html app.js app-core.js compare.js styles.css /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
