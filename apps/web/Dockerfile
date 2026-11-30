FROM node:24-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
RUN npm ci --workspace=apps/web --include-workspace-root
COPY apps/web apps/web
RUN npm run build --workspace=apps/web

FROM nginx:alpine
COPY --from=build /repo/apps/web/dist/web/browser /usr/share/nginx/html
EXPOSE 80