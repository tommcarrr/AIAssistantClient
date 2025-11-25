FROM nginx:alpine

# Copy the local files (we've already copied iComplyDummy contents here)
COPY . /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
