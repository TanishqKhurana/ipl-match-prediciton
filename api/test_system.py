"""
Run this while your FastAPI server is running on port 8000.
It tests NLP query accuracy and measures API response times.
"""
import requests
import time
import json

API = "http://127.0.0.1:8000"

# ── NLP QUERY ACCURACY TEST ──
# Each test: (query, expected_chart_type, category)
QUERY_TESTS = [
    # Single-player stats
    ("Kohli runs per season", "bar", "Single-player stats"),
    ("Bumrah wickets per season", "bar", "Single-player stats"),
    ("Dhoni strike rate by phase", "bar", "Single-player stats"),
    ("Kohli career stats", "stat_card", "Single-player stats"),
    ("Pant last 5 matches", "bar", "Single-player stats"),
    ("Kohli average at Chinnaswamy", "stat_card", "Single-player stats"),
    ("Kohli vs CSK", "stat_card", "Single-player stats"),
    ("Bumrah wickets trend", "line", "Single-player stats"),
    ("Rohit sixes per season", "bar", "Single-player stats"),
    ("Jadeja partnerships", "horizontal_bar", "Single-player stats"),
    ("Kohli runs breakdown", "pie", "Single-player stats"),
    ("Kohli venue stats", "horizontal_bar", "Single-player stats"),

    # Leaderboards
    ("top 10 run scorers in 2024", "horizontal_bar", "Leaderboards"),
    ("top 5 wickets in 2024", "horizontal_bar", "Leaderboards"),
    ("top 10 sixes in 2025", "horizontal_bar", "Leaderboards"),
    ("top 5 economy in 2024", "horizontal_bar", "Leaderboards"),
    ("top 10 highest scores in 2023", "horizontal_bar", "Leaderboards"),

    # Comparisons
    ("compare Kohli and Rohit runs by phase", "grouped_bar", "Comparisons"),
    ("compare Bumrah and Archer wickets per season", "grouped_bar", "Comparisons"),
    ("compare Kohli and Rohit runs per season", "grouped_bar", "Comparisons"),
    ("compare Pant and Dhoni strike rate by phase", "grouped_bar", "Comparisons"),

    # Player matchups
    ("Kohli vs Bumrah", "matchup_card", "Player matchups"),
    ("Rohit vs Rashid Khan", "matchup_card", "Player matchups"),
    ("Pant vs Starc", "matchup_card", "Player matchups"),

    # Team H2H
    ("MI vs CSK", "team_h2h", "Team H2H"),
    ("RCB vs MI", "team_h2h", "Team H2H"),
    ("DC vs KKR", "team_h2h", "Team H2H"),
    ("MI vs CSK at Wankhede", "team_h2h", "Team H2H"),

    # Radar / DNA
    ("Kohli DNA", "radar", "Radar / DNA"),
    ("Bumrah radar", "radar", "Radar / DNA"),
    ("Jadeja DNA", "radar", "Radar / DNA"),

    # Vs Type
    ("Kohli vs spin", "vs_type_card", "Vs Type"),
    ("Bumrah to left handers", "vs_type_card", "Vs Type"),
    ("Rohit vs pace", "vs_type_card", "Vs Type"),

    # Scatter / Complex
    ("SR vs average scatter plot in 2024", "scatter", "Scatter / Complex"),
]

print("=" * 60)
print("NLP QUERY ACCURACY TEST")
print("=" * 60)

categories = {}
total_correct = 0
total_tested = 0

for query, expected_type, category in QUERY_TESTS:
    try:
        r = requests.get(f"{API}/query", params={"prompt": query}, timeout=10)
        data = r.json()
        actual_type = data.get("chart_type", "error")
        correct = actual_type == expected_type
        
        if category not in categories:
            categories[category] = {"tested": 0, "correct": 0}
        categories[category]["tested"] += 1
        total_tested += 1
        
        if correct:
            categories[category]["correct"] += 1
            total_correct += 1
            status = "PASS"
        else:
            status = f"FAIL (got {actual_type})"
        
        print(f"  [{status}] {query}")
    except Exception as e:
        print(f"  [ERROR] {query}: {e}")
        if category not in categories:
            categories[category] = {"tested": 0, "correct": 0}
        categories[category]["tested"] += 1
        total_tested += 1

print()
print("─" * 60)
print(f"{'Category':<25} {'Tested':>8} {'Correct':>8} {'Accuracy':>10}")
print("─" * 60)
for cat, vals in categories.items():
    acc = round(vals["correct"] / vals["tested"] * 100) if vals["tested"] > 0 else 0
    print(f"{cat:<25} {vals['tested']:>8} {vals['correct']:>8} {acc:>9}%")
print("─" * 60)
overall = round(total_correct / total_tested * 100) if total_tested > 0 else 0
print(f"{'TOTAL':<25} {total_tested:>8} {total_correct:>8} {overall:>9}%")
print()

# ── API RESPONSE TIME TEST ──
print("=" * 60)
print("API RESPONSE TIME TEST")
print("=" * 60)

ENDPOINTS = [
    ("GET", "/player/V Kohli", "Player profile"),
    ("GET", "/query?prompt=Kohli runs per season", "NLP query (simple)"),
    ("GET", "/query?prompt=compare Kohli and Rohit runs by phase", "NLP query (complex)"),
    ("GET", "/query?prompt=MI vs CSK", "NLP query (team H2H)"),
    ("GET", "/query?prompt=top 10 run scorers in 2024", "NLP query (leaderboard)"),
    ("POST", "/scouting/recommend", "Scouting search"),
    ("GET", "/scouting/dossier/V Kohli?team=MI", "Scouting dossier"),
    ("GET", "/auction/squad-analysis/MI", "Squad analysis"),
    ("GET", "/scouting/filters", "Scouting filters"),
]

print()
print(f"{'Endpoint':<35} {'Avg (ms)':>10} {'Min (ms)':>10} {'Max (ms)':>10}")
print("─" * 70)

for method, endpoint, label in ENDPOINTS:
    times = []
    for _ in range(3):  # 3 runs each
        try:
            start = time.time()
            if method == "POST":
                r = requests.post(f"{API}{endpoint}",
                    json={"topN": 50},
                    headers={"Content-Type": "application/json"},
                    timeout=10)
            else:
                r = requests.get(f"{API}{endpoint}", timeout=10)
            elapsed = (time.time() - start) * 1000
            if r.status_code == 200:
                times.append(elapsed)
        except:
            pass
    
    if times:
        avg = round(sum(times) / len(times))
        mn = round(min(times))
        mx = round(max(times))
        print(f"{label:<35} {avg:>10} {mn:>10} {mx:>10}")
    else:
        print(f"{label:<35} {'FAILED':>10}")

print()
print("Done! Copy these tables into your report.")
