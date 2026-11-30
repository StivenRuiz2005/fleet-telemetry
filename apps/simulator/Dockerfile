FROM node:24-alpine
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/simulator/package.json apps/simulator/
RUN npm ci --workspace=apps/simulator --include-workspace-root
COPY apps/simulator apps/simulator
CMD ["npm", "run", "start", "--workspace=apps/simulator"]