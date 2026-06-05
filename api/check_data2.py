import pandas as pd
import os

print("=== Checking available data sources for nationality ===\n")

# Check squads_2026
try:
    sq = pd.read_csv('../data/squads_2026_complete.csv')
    print(f"squads_2026_complete.csv: {len(sq)} rows")
    print(f"  Columns: {list(sq.columns)}")
    if 'is_overseas' in sq.columns:
        print(f"  is_overseas counts: {sq['is_overseas'].value_counts().to_dict()}")
        overseas_names = set(sq[sq['is_overseas'] == True]['player'].values) if 'player' in sq.columns else set()
        print(f"  Overseas players: {len(overseas_names)}")
        print(f"  Sample overseas: {list(overseas_names)[:8]}")
    print()
except Exception as e:
    print(f"squads_2026: ERROR - {e}\n")

# Check player_career_info
try:
    ci = pd.read_csv('../data/player_career_info.csv')
    print(f"player_career_info.csv: {len(ci)} rows")
    print(f"  Columns: {list(ci.columns)}")
    print()
except Exception as e:
    print(f"player_career_info: ERROR - {e}\n")

# Check player_metadata
try:
    pm = pd.read_csv('../data/player_metadata.csv')
    print(f"player_metadata.csv: {len(pm)} rows")
    print(f"  Columns: {list(pm.columns)}")
    if 'nationality' in pm.columns:
        print(f"  nationality counts: {pm['nationality'].value_counts().to_dict()}")
    print()
except Exception as e:
    print(f"player_metadata: ERROR - {e}\n")

# Check scouting profiles - how many "Indian" players are NOT in career_info
try:
    sp = pd.read_csv('../data/scouting_profiles.csv')
    ci = pd.read_csv('../data/player_career_info.csv')
    ipl_names = set(ci['player'].unique())
    indian_sp = sp[sp['nationality'] == 'Indian']
    not_in_ipl = indian_sp[~indian_sp['player'].isin(ipl_names)]
    print(f"=== Indian-tagged players NOT in IPL career data ===")
    print(f"Total: {len(not_in_ipl)} out of {len(indian_sp)} Indian players")
    print(f"Sample names:")
    for _, row in not_in_ipl.head(20).iterrows():
        print(f"  {row['player']} | league: {row['source_league']} | score: {row.get('scouting_score', '?')}")
except Exception as e:
    print(f"Cross-reference ERROR: {e}")
