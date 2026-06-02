#!/bin/bash

# Setup Docker Permission & Run Services for Toko Hijau App

echo "🔧 Setting up Docker permissions..."

# Add user to docker group
sudo usermod -aG docker $USER 2>/dev/null || true

# Apply group membership without logout
newgrp docker <<EOF
echo "✅ Docker permission configured"
echo ""
echo "🚀 Building Docker images..."
cd /home/wordcode21/Development/tokoHijauApp
docker-compose build --no-cache
echo ""
echo "🐳 Starting services..."
docker-compose up -d
echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10
echo ""
echo "✅ Services started!"
echo ""
docker-compose ps
echo ""
echo "🌐 Access your application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000/api/health"
echo "   Database: localhost:5432"
echo ""
echo "📝 Default Admin Credentials:"
echo "   Username: admin"
echo "   Password: admin123"
EOF
