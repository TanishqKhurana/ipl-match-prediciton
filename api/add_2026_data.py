"""
Transform IPL 2026 data to match master_ipl.csv format and append.
Run from api/ folder: python add_2026_data.py
"""
import pandas as pd
import numpy as np

MASTER_PATH = '../data/master_ipl.csv'
DELIVERIES_2026 = '../data/26-deliveries.csv'
MATCHES_2026 = '../data/26-matches.csv'

TEAM_FULL = {
    'RCB': 'Royal Challengers Bengaluru',
    'SRH': 'Sunrisers Hyderabad',
    'MI': 'Mumbai Indians',
    'KKR': 'Kolkata Knight Riders',
    'CSK': 'Chennai Super Kings',
    'DC': 'Delhi Capitals',
    'GT': 'Gujarat Titans',
    'LSG': 'Lucknow Super Giants',
    'PBKS': 'Punjab Kings',
    'RR': 'Rajasthan Royals',
}

CITY_MAP = {
    'Bengaluru': 'Bangalore', 'Mumbai': 'Mumbai', 'Chennai': 'Chennai',
    'Delhi': 'Delhi', 'Kolkata': 'Kolkata', 'Hyderabad': 'Hyderabad',
    'Jaipur': 'Jaipur', 'Ahmedabad': 'Ahmedabad', 'Lucknow': 'Lucknow',
    'Mohali': 'Mohali', 'Dharamsala': 'Dharamsala', 'Pune': 'Pune',
    'Guwahati': 'Guwahati', 'Visakhapatnam': 'Visakhapatnam',
}

print("Loading data...")
dl = pd.read_csv(DELIVERIES_2026)
mt = pd.read_csv(MATCHES_2026)
master = pd.read_csv(MASTER_PATH, low_memory=False)
print(f"Master: {len(master)} rows | 2026 deliveries: {len(dl)} | 2026 matches: {len(mt)}")

# Build match lookup from matches.csv
match_info = {}
for _, row in mt.iterrows():
    mid = row['match_id']
    winner_raw = str(row.get('match_winner', ''))
    winner = TEAM_FULL.get(winner_raw, winner_raw)
    toss_raw = str(row.get('toss_winner', ''))
    toss_winner = TEAM_FULL.get(toss_raw, toss_raw)
    match_info[mid] = {
        'winner': winner,
        'toss_winner': toss_winner,
        'toss_decision': row.get('toss_decision', ''),
        'player_of_match': row.get('player_of_the_match', ''),
    }

# Derive winner from deliveries for matches NOT in matches.csv
print("Computing winners from deliveries for missing matches...")
match_groups = dl.groupby('match_no')
for match_no, group in match_groups:
    if match_no not in match_info:
        inn1 = group[group['innings'] == 1]
        inn2 = group[group['innings'] == 2]
        runs1 = inn1['runs_of_bat'].sum() + inn1['extras'].sum()
        runs2 = inn2['runs_of_bat'].sum() + inn2['extras'].sum()
        team1 = inn1['batting_team'].iloc[0] if len(inn1) > 0 else ''
        team2 = inn2['batting_team'].iloc[0] if len(inn2) > 0 else ''
        if runs1 > runs2:
            w = TEAM_FULL.get(team1, team1)
        elif runs2 > runs1:
            w = TEAM_FULL.get(team2, team2)
        else:
            w = 'Tie'
        match_info[match_no] = {
            'winner': w, 'toss_winner': '', 'toss_decision': '', 'player_of_match': '',
        }

# Parse over column: "0.1" -> over=0, ball=1
def parse_over(val):
    s = str(val)
    if '.' in s:
        parts = s.split('.')
        return int(parts[0]), int(parts[1])
    return int(val), 1

# Extract city from venue string
def extract_city(venue):
    if pd.isna(venue):
        return ''
    for city_key, city_val in CITY_MAP.items():
        if city_key.lower() in str(venue).lower():
            return city_val
    # Try extracting after last comma
    parts = str(venue).split(',')
    if len(parts) > 1:
        return parts[-1].strip()
    return ''

# Compute phase from over number
def get_phase(over):
    if over <= 5:
        return 'Powerplay'
    elif over <= 15:
        return 'Middle'
    else:
        return 'Death'

print("Transforming 2026 deliveries...")
rows = []
for _, d in dl.iterrows():
    over_num, ball_num = parse_over(d['over'])
    bat_team = TEAM_FULL.get(d['batting_team'], d['batting_team'])
    bowl_team = TEAM_FULL.get(d['bowling_team'], d['bowling_team'])
    bat_runs = int(d['runs_of_bat']) if pd.notna(d['runs_of_bat']) else 0
    extras = int(d['extras']) if pd.notna(d['extras']) else 0
    mi = match_info.get(d['match_no'], {})
    winner = mi.get('winner', '')
    batting_won = 1 if bat_team == winner else 0

    rows.append({
        'matchId': 2026000 + int(d['match_no']),
        'inning': int(d['innings']) if pd.notna(d['innings']) else 1,
        'over_ball': d['over'],
        'over': over_num,
        'ball': ball_num,
        'batting_team': bat_team,
        'bowling_team': bowl_team,
        'batsman': d['striker'],
        'non_striker': np.nan,
        'bowler': d['bowler'],
        'batsman_runs': bat_runs,
        'extras': extras,
        'is_wide': 1 if pd.notna(d['wide']) and d['wide'] > 0 else 0,
        'is_no_ball': 1 if pd.notna(d['noballs']) and d['noballs'] > 0 else 0,
        'byes': int(d['byes']) if pd.notna(d['byes']) else 0,
        'leg_byes': int(d['legbyes']) if pd.notna(d['legbyes']) else 0,
        'penalty': 0,
        'dismissal_kind': d['wicket_type'] if pd.notna(d['wicket_type']) else np.nan,
        'player_dismissed': d['player_dismissed'] if pd.notna(d['player_dismissed']) else np.nan,
        'date': d['date'],
        'season': 2026,
        'total_runs': bat_runs + extras,
        'is_wicket': 1 if pd.notna(d['wicket_type']) and str(d['wicket_type']).strip() != '' else 0,
        'is_four': 1 if bat_runs == 4 else 0,
        'is_six': 1 if bat_runs == 6 else 0,
        'phase': get_phase(over_num),
        'venue': d['venue'],
        'city': extract_city(d['venue']),
        'toss_winner': mi.get('toss_winner', ''),
        'toss_decision': mi.get('toss_decision', ''),
        'winner': winner,
        'player_of_match': mi.get('player_of_match', ''),
        'method': np.nan,
        'batting_team_won': batting_won,
    })

transformed = pd.DataFrame(rows)

# Ensure column order matches master
transformed = transformed[master.columns]

print(f"Transformed: {len(transformed)} rows, {len(transformed.columns)} columns")
print(f"\nSample row:")
sample = transformed.iloc[0].to_dict()
for k, v in sample.items():
    print(f"  {k}: {v}")

# Append
combined = pd.concat([master, transformed], ignore_index=True)
print(f"\nBefore: {len(master)} | Added: {len(transformed)} | After: {len(combined)}")

combined.to_csv(MASTER_PATH, index=False)
print(f"Saved to {MASTER_PATH}")

# Verify
print(f"\n=== Verification ===")
print(f"Seasons: {sorted(combined['season'].dropna().unique().astype(int))}")
print(f"2026 deliveries: {len(combined[combined['season'] == 2026])}")
print(f"2026 matches: {combined[combined['season'] == 2026]['matchId'].nunique()}")
print(f"2026 teams: {sorted(combined[combined['season'] == 2026]['batting_team'].unique())}")
