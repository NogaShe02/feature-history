# Quick Start Guide

## 1. Setup
```bash
git clone <repository-url>
cd feature-history
npm install
cp .env.example .env
```

## 2. Configure
Edit `.env`:
```env
ADO_PAT=your_personal_access_token
ADO_ORGANIZATION=your_organization_name
ADO_PROJECT=your_project_name
```

## 3. Run
```bash
# Collect data
npm run dev

# View dashboard
npm run serve
```

Open http://localhost:8080/feature-dash.html

For detailed instructions, see the [full README](README.md).