# ────────────────────────────────────────────
# Stage 1: Build Angular Frontend
# ────────────────────────────────────────────
FROM node:20-alpine AS build
WORKDIR /app
ARG NG_BUILD_CONFIGURATION=production
COPY . .
# Offline-friendly: reuse host-installed deps instead of downloading from npm registry.
RUN test -d node_modules || (echo "Missing node_modules in build context. Run 'cd frontend && npm ci' on the host first." >&2 && exit 1)
RUN ./node_modules/.bin/ng build --configuration ${NG_BUILD_CONFIGURATION}

# ────────────────────────────────────────────
# Stage 2: Serve with Nginx
# ────────────────────────────────────────────
FROM nginx:alpine
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Angular SSR builds can output `index.csr.html` for the client-rendered entrypoint.
# Ensure Nginx serves the Angular app instead of the default welcome page.
RUN if [ -f /usr/share/nginx/html/index.csr.html ]; then cp /usr/share/nginx/html/index.csr.html /usr/share/nginx/html/index.html; fi
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
