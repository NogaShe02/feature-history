# Fresh Start Guide

## Step 1: Open a NEW Terminal

Press **Ctrl + `** (backtick key) in VS Code to open a fresh terminal.

If that doesn't work, go to: **Terminal** menu → **New Terminal**

## Step 2: Make Sure You're in the Right Folder

You should see this in your terminal:
```
C:\Users\nogashemer\feature-history>
```

If not, type:
```powershell
cd c:\Users\nogashemer\feature-history
```

## Step 3: Run the Interactive Query

```powershell
npm run query
```

## Step 4: Answer the Questions

The script will ask you to pick:

1. **Area Path** (choose 1-4)
   - Example: Enter `1` for MTP OneSoc Ex
   
2. **Work Item Type** (choose 1-4)
   - Example: Enter `1` for Feature
   
3. **Tags** (comma-separated numbers or press Enter)
   - Example: Enter `1,2,3` or just press Enter for all

## Step 5: Wait for Results

The script will:
- Query Azure DevOps
- Show "✅ Query completed successfully!"
- Tell you next steps

## Step 6: View Dashboard

Run:
```powershell
npm run serve
```

Then open:
```
http://127.0.0.1:8080/src/dashboard/mtp-ex-dashboard.html
```

---

## Troubleshooting

**Terminal not responding?**
- Press Ctrl+C to stop any running command
- Close terminal (X button) and open a new one
- Try again

**Still stuck?**
- Tell me the exact error message you see

**Just want to view existing data?**
- Skip steps 1-5
- Just run: `npm run serve`
- Then open the dashboard link
