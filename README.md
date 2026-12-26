# Setup
    cd backend && npm install && cp .env.example .env   # set DB_USER, DB_PASSWORD, etc.
    npm run seed && npm start
    cd ../frontend && npm install && npm run dev        # http://localhost:5173
Admin: /admin (password = ADMIN_PASSWORD in backend/.env)

git add .
git commit -m "new updates"
git push