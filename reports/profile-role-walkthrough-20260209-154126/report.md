# Profile Role Walkthrough Checklist

- Timestamp: 20260209-154126
- Total checks: 8
- PASS: 5
- FAIL: 3

## Role: customer
- Screenshot: `reports\profile-role-walkthrough-20260209-154126\customer-profile.png`
- [PASS] Sidebar has Profile entry and navigates to profile page — Clicked Profile item from sidebar
- [PASS] Role-specific profile heading rendered — Expected heading: Learner Profile
- [PASS] Profile edit fields are visible — Display Name and Email inputs found
- [PASS] Logout button is visible on profile page — Logout control visible in profile action row
- [PASS] Profile info can be edited and saved — Saved name changed from 'Demo Student' to 'Demo Student QA'
- [FAIL] Profile flow execution — Unhandled error: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded


## Role: creator
- Screenshot: `reports\profile-role-walkthrough-20260209-154126\creator-profile.png`
- [FAIL] Profile flow execution — Unhandled error: Page.goto: Page crashed
Call log:
  - navigating to "http://localhost:5173/", waiting until "load"


## Role: admin
- Screenshot: `reports\profile-role-walkthrough-20260209-154126\admin-profile.png`
- [FAIL] Profile flow execution — Unhandled error: Page.goto: Page crashed
Call log:
  - navigating to "http://localhost:5173/", waiting until "load"

