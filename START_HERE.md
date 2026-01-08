# START HERE - Simple Setup Guide

## Step 1: Get Your Access Token
This lets the tool talk to your Azure DevOps account.

1. Go to: https://dev.azure.com/
2. Log in with your Microsoft account
3. Click your **profile icon** (top right corner)
4. Click **Personal access tokens**
5. Click **New Token**
6. Fill in:
   - **Name**: `feature-history`
   - **Organization**: Pick your organization
   - **Scopes**: Check the box for **Work Items (Read)**
7. Click **Create**
8. **Copy the token** (it only shows once!)

## Step 2: Create Configuration File
1. In this folder, create a new file called `.env`
2. Paste this into it:
```
ADO_PAT=PASTE_YOUR_TOKEN_HERE
ADO_ORGANIZATION=your_organization_name
ADO_PROJECT=your_project_name
```

Example:
```
ADO_PAT=abc123xyz789
ADO_ORGANIZATION=microsoft
ADO_PROJECT=MyProject
```

## Step 3: Install
Open PowerShell in this folder and run:
```powershell
npm install
```

This downloads all the code libraries. Wait for it to finish.

## Step 4: Get Your Data
Run:
```powershell
npm run dev
```

This talks to Azure DevOps and saves all your feature data. It will take a minute or two.

## Step 5: View Dashboard
Run:
```powershell
npm run serve
```

Then open your web browser and go to:
```
http://localhost:8080/feature-dash.html
```

You should see your features displayed!

---

## That's It!

If something doesn't work, check:
- Did you paste the token correctly in `.env`?
- Did you use the right organization and project names?
- Are you connected to the internet?

Questions? The detailed guide is in `README.md`
