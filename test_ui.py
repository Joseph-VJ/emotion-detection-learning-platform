"""
EduQuest UI Design & Role Test
Tests all 3 roles: customer, creator, admin
Takes screenshots of every key screen for visual review.
"""
from playwright.sync_api import sync_playwright
import os, time, sys

SCREENSHOTS = "F:/college-project/google-aswin-project-working/screenshots"
os.makedirs(SCREENSHOTS, exist_ok=True)

BASE = "http://localhost:5173"


def screenshot(page, name):
    path = os.path.join(SCREENSHOTS, f"{name}.png")
    try:
        page.screenshot(path=path, full_page=False)
        print(f"  Screenshot: {name}.png")
    except Exception as e:
        print(f"  Screenshot failed ({name}): {e}")
    return path


def clear_session(page):
    page.evaluate("() => { localStorage.clear(); }")
    page.goto(BASE)
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(1000)


def login_as(page, email, password):
    clear_session(page)
    sign_in = page.locator("text=Sign In").first
    if sign_in.is_visible():
        sign_in.click()
        page.wait_for_timeout(300)
    page.locator('input[name="email"]').fill(email)
    page.locator('input[name="password"]').fill(password)
    page.locator('button[type="submit"]').click()
    page.wait_for_timeout(2500)
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(500)


def main():
    print("=" * 60)
    print("EduQuest UI Design & Role Verification")
    print("=" * 60)

    with sync_playwright() as p:
        # Try multiple browser strategies
        browser = None
        for attempt in [
            lambda: p.chromium.launch(channel="msedge", headless=True),
            lambda: p.chromium.launch(headless=True, args=["--disable-gpu", "--disable-dev-shm-usage", "--no-sandbox"]),
            lambda: p.chromium.launch(headless=False, args=["--disable-gpu"]),
        ]:
            try:
                browser = attempt()
                # Quick connectivity test
                ctx = browser.new_context(viewport={"width": 1280, "height": 800})
                pg = ctx.new_page()
                pg.goto("about:blank")
                pg.wait_for_timeout(500)
                content = pg.content()
                pg.close()
                ctx.close()
                print(f"  Browser launched successfully: {browser.browser_type.name}")
                break
            except Exception as e:
                print(f"  Browser attempt failed: {e}")
                if browser:
                    try: browser.close()
                    except: pass
                    browser = None

        if not browser:
            print("ERROR: Could not launch any browser. Falling back to API-only testing.")
            return api_only_test()

        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()
        errors = []

        try:
            # ─── 1. LOGIN PAGE ───
            print("\n--- Login Page ---")
            page.goto(BASE)
            page.wait_for_load_state("networkidle")
            page.wait_for_timeout(2000)
            screenshot(page, "01_login_page")

            has_title = page.locator("text=EduQuest").count() > 0
            has_signin = page.locator("text=Sign In").count() > 0
            has_create = page.locator("text=Create Account").count() > 0
            print(f"  EduQuest title: {'OK' if has_title else 'MISSING'}")
            print(f"  Sign In tab: {'OK' if has_signin else 'MISSING'}")
            print(f"  Create Account tab: {'OK' if has_create else 'MISSING'}")
            if not has_title: errors.append("Login: EduQuest title missing")

            # Registration form with role selector
            page.locator("text=Create Account").first.click()
            page.wait_for_timeout(500)
            screenshot(page, "02_register_form")

            role_select = page.locator('select[name="role"]')
            if role_select.count() > 0:
                options = role_select.locator("option").all_text_contents()
                print(f"  Role options: {options}")
                has_customer = any("Customer" in o for o in options)
                has_creator = any("Creator" in o for o in options)
                print(f"  Customer option: {'OK' if has_customer else 'MISSING'}")
                print(f"  Creator option: {'OK' if has_creator else 'MISSING'}")
                if not has_customer: errors.append("Register: Customer option missing")
                if not has_creator: errors.append("Register: Creator option missing")
            else:
                print("  Role selector: MISSING")
                errors.append("Register: Role selector missing")

            # ─── 2. CUSTOMER ROLE ───
            print("\n--- Customer Role (demo@eduquest.com) ---")
            login_as(page, "demo@eduquest.com", "demo123")
            screenshot(page, "03_customer_dashboard")

            sidebar = page.locator("aside")
            if sidebar.count() > 0:
                tooltips = sidebar.locator("[class*='absolute']").all()
                labels = [t.text_content().strip() for t in tooltips if t.text_content().strip()]
                print(f"  Sidebar items: {labels}")
                for expected in ["Overview", "Courses", "Quest Map", "Profile", "Leaderboard"]:
                    found = any(expected in l for l in labels)
                    print(f"    {expected}: {'OK' if found else 'MISSING'}")
                    if not found: errors.append(f"Customer sidebar: {expected} missing")
            else:
                print("  Sidebar: MISSING")
                errors.append("Customer: Sidebar missing")

            page_text = page.locator("main").first.text_content() if page.locator("main").count() > 0 else ""
            print(f"  Dashboard has content: {'OK' if len(page_text) > 50 else 'EMPTY'}")

            # ─── 3. CREATOR ROLE ───
            print("\n--- Creator Role (creator@eduquest.com) ---")
            login_as(page, "creator@eduquest.com", "creator123")
            screenshot(page, "04_creator_dashboard")

            sidebar = page.locator("aside")
            if sidebar.count() > 0:
                tooltips = sidebar.locator("[class*='absolute']").all()
                labels = [t.text_content().strip() for t in tooltips if t.text_content().strip()]
                print(f"  Sidebar items: {labels}")
                for expected in ["Overview", "Upload", "My Courses", "Analytics"]:
                    found = any(expected in l for l in labels)
                    print(f"    {expected}: {'OK' if found else 'MISSING'}")
                    if not found: errors.append(f"Creator sidebar: {expected} missing")

            has_upload_btn = page.locator("text=Upload New Course").count() > 0
            print(f"  Upload New Course btn: {'OK' if has_upload_btn else 'MISSING'}")
            if not has_upload_btn: errors.append("Creator: Upload button missing")

            has_my_courses = page.locator("text=My Courses").count() > 0
            print(f"  My Courses section: {'OK' if has_my_courses else 'MISSING'}")

            # Navigate to Upload page
            print("\n--- Creator Upload Page ---")
            if has_upload_btn:
                page.locator("text=Upload New Course").first.click()
                page.wait_for_timeout(1500)
                page.wait_for_load_state("networkidle")
            screenshot(page, "05_creator_upload_page")

            fields = {
                "title": page.locator('input[name="title"]').count() > 0,
                "description": page.locator('textarea[name="description"]').count() > 0,
                "subject": page.locator('select[name="subject"]').count() > 0,
                "difficulty": page.locator('select[name="difficulty"]').count() > 0,
                "duration": page.locator('input[name="duration"]').count() > 0,
                "xpReward": page.locator('input[name="xpReward"]').count() > 0,
                "video_upload": page.locator('input[type="file"]').count() > 0,
                "publish_btn": page.locator("text=Publish Course").count() > 0,
            }
            for f, ok in fields.items():
                print(f"  {f}: {'OK' if ok else 'MISSING'}")
                if not ok: errors.append(f"Creator upload: {f} missing")

            subject_sel = page.locator('select[name="subject"]')
            if subject_sel.count() > 0:
                subjects = subject_sel.locator("option").all_text_contents()
                print(f"  Subject options: {subjects}")

            # Fill form to verify interactivity
            if fields["title"]:
                page.locator('input[name="title"]').fill("Test: Python Basics")
            if fields["description"]:
                page.locator('textarea[name="description"]').fill("A test course.")
            if fields["duration"]:
                page.locator('input[name="duration"]').fill("45")
            screenshot(page, "06_creator_upload_filled")

            # My Content page
            print("\n--- Creator Content Page ---")
            sidebar = page.locator("aside")
            if sidebar.count() > 0:
                nav_buttons = sidebar.locator("nav button").all()
                if len(nav_buttons) >= 3:
                    nav_buttons[2].click()
                    page.wait_for_timeout(1500)
                    page.wait_for_load_state("networkidle")
            screenshot(page, "07_creator_content")
            has_content = page.locator("text=My Content").count() > 0
            print(f"  My Content heading: {'OK' if has_content else 'MISSING'}")
            has_courses = page.locator("text=Computer Science").count() > 0
            print(f"  Courses listed: {'YES' if has_courses else 'NO'}")

            # Analytics page
            print("\n--- Creator Analytics Page ---")
            if sidebar.count() > 0:
                nav_buttons = sidebar.locator("nav button").all()
                if len(nav_buttons) >= 4:
                    nav_buttons[3].click()
                    page.wait_for_timeout(1500)
                    page.wait_for_load_state("networkidle")
            screenshot(page, "08_creator_analytics")
            has_analytics = page.locator("text=Analytics").count() > 0
            print(f"  Analytics heading: {'OK' if has_analytics else 'MISSING'}")

            # ─── 4. ADMIN ROLE ───
            print("\n--- Admin Role (admin@eduquest.com) ---")
            login_as(page, "admin@eduquest.com", "admin123")
            screenshot(page, "09_admin_dashboard")

            sidebar = page.locator("aside")
            if sidebar.count() > 0:
                tooltips = sidebar.locator("[class*='absolute']").all()
                labels = [t.text_content().strip() for t in tooltips if t.text_content().strip()]
                print(f"  Sidebar items: {labels}")
                for expected in ["Overview", "Mission Builder", "Users", "Reports"]:
                    found = any(expected in l for l in labels)
                    print(f"    {expected}: {'OK' if found else 'MISSING'}")
                    if not found: errors.append(f"Admin sidebar: {expected} missing")

            page_text = page.locator("main").first.text_content() if page.locator("main").count() > 0 else ""
            print(f"  Dashboard has content: {'OK' if len(page_text) > 50 else 'EMPTY'}")

        except Exception as e:
            print(f"\nTEST ERROR: {e}")
            import traceback
            traceback.print_exc()
            try: screenshot(page, "ERROR_state")
            except: pass
            errors.append(f"Test crashed: {e}")

        # ─── RESULTS ───
        print("\n" + "=" * 60)
        if errors:
            print(f"ISSUES FOUND: {len(errors)}")
            for e in errors:
                print(f"  - {e}")
        else:
            print("ALL CHECKS PASSED")
        print(f"\nScreenshots saved to: {SCREENSHOTS}/")
        print("=" * 60)

        browser.close()


def api_only_test():
    """Fallback: test backend API directly if browser won't launch."""
    import urllib.request, json

    print("\n--- API-Only Testing (backend at localhost:5000) ---")
    errors = []

    # Test health
    try:
        resp = urllib.request.urlopen("http://localhost:5000/health")
        data = json.loads(resp.read())
        print(f"  Health: {data.get('status', 'UNKNOWN')}")
    except Exception as e:
        print(f"  Health check failed: {e}")
        errors.append("Health check failed")

    # Test login for each role
    for role, email, password in [
        ("customer", "demo@eduquest.com", "demo123"),
        ("creator", "creator@eduquest.com", "creator123"),
        ("admin", "admin@eduquest.com", "admin123"),
    ]:
        try:
            payload = json.dumps({"email": email, "password": password}).encode()
            req = urllib.request.Request(
                "http://localhost:5000/api/auth/login",
                data=payload,
                headers={"Content-Type": "application/json"},
            )
            resp = urllib.request.urlopen(req)
            data = json.loads(resp.read())
            user = data.get("user", {})
            print(f"  {role} login: OK (role={user.get('role')}, name={user.get('name')})")
            if user.get("role") != role:
                errors.append(f"{role}: expected role '{role}', got '{user.get('role')}'")

            # Test creator-specific endpoints
            if role == "creator":
                token = data.get("token")
                req2 = urllib.request.Request(
                    "http://localhost:5000/api/creator/missions",
                    headers={"Authorization": f"Bearer {token}"},
                )
                resp2 = urllib.request.urlopen(req2)
                missions = json.loads(resp2.read())
                print(f"  Creator missions: {missions.get('count', 0)} found")

                req3 = urllib.request.Request(
                    "http://localhost:5000/api/creator/analytics",
                    headers={"Authorization": f"Bearer {token}"},
                )
                resp3 = urllib.request.urlopen(req3)
                analytics = json.loads(resp3.read())
                print(f"  Creator analytics: {analytics.get('data', {}).get('totalMissions', 0)} missions")

        except Exception as e:
            print(f"  {role} login: FAILED ({e})")
            errors.append(f"{role} login failed")

    # Test missions endpoint
    try:
        resp = urllib.request.urlopen("http://localhost:5000/api/missions")
        data = json.loads(resp.read())
        missions = data.get("data", [])
        print(f"  Missions endpoint: {len(missions)} missions available")
        for m in missions[:3]:
            print(f"    - {m.get('title')} ({m.get('difficulty')}) by {m.get('createdBy', 'N/A')[:8]}...")
    except Exception as e:
        print(f"  Missions: FAILED ({e})")
        errors.append("Missions endpoint failed")

    print("\n" + "=" * 60)
    if errors:
        print(f"ISSUES FOUND: {len(errors)}")
        for e in errors:
            print(f"  - {e}")
    else:
        print("ALL API CHECKS PASSED")
    print("=" * 60)


if __name__ == "__main__":
    main()
