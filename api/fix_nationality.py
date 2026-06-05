"""
Comprehensive nationality fix for scouting_profiles.csv
Logic:
  1. In squads_2026 with is_overseas=True → Overseas
  2. In player_career_info (real IPL players) → keep as Indian
  3. NOT in career_info + source_league is SMAT → Indian (domestic)
  4. NOT in career_info + any other league → Overseas
"""
import pandas as pd

sp = pd.read_csv('../data/scouting_profiles.csv')
ci = pd.read_csv('../data/player_career_info.csv')
sq = pd.read_csv('../data/squads_2026_complete.csv')

print(f"Loaded: {len(sp)} scouting profiles, {len(ci)} career info, {len(sq)} squad players")

ipl_players = set(ci['player'].unique())
overseas_squad = set(sq[sq['is_overseas'] == True]['player'].values)

print(f"IPL career players: {len(ipl_players)}")
print(f"Overseas in 2026 squads: {len(overseas_squad)}")

before_indian = (sp['nationality'] == 'Indian').sum()
before_overseas = (sp['nationality'] == 'Overseas').sum()
print(f"\nBefore: Indian={before_indian}, Overseas={before_overseas}")

fixed = 0

for idx, row in sp.iterrows():
    player = row['player']
    current_nat = row['nationality']
    source = row['source_league'] if pd.notna(row.get('source_league')) else ''

    # Rule 1: squads_2026 overseas players are definitely overseas
    if player in overseas_squad and current_nat == 'Indian':
        sp.at[idx, 'nationality'] = 'Overseas'
        fixed += 1
        continue

    # Rule 2: in IPL career data → trust existing nationality (skip)
    if player in ipl_players:
        continue

    # Rule 3: NOT in IPL career data + SMAT → Indian domestic (correct)
    if source == 'Syed Mushtaq Ali Trophy':
        continue

    # Rule 4: NOT in IPL career data + any other source → Overseas
    if current_nat == 'Indian':
        sp.at[idx, 'nationality'] = 'Overseas'
        fixed += 1

print(f"Fixed {fixed} nationality values")

after_indian = (sp['nationality'] == 'Indian').sum()
after_overseas = (sp['nationality'] == 'Overseas').sum()
print(f"After:  Indian={after_indian}, Overseas={after_overseas}")

# Verify — show Indian players by source league
indian = sp[sp['nationality'] == 'Indian']
print(f"\n=== Indian players by source_league (after fix) ===")
print(indian['source_league'].value_counts())

# Spot check — show some Indian players not in career_info
remaining = indian[~indian['player'].isin(ipl_players)]
print(f"\nIndian players NOT in career_info (should only be SMAT): {len(remaining)}")
if len(remaining) > 0:
    print(remaining[['player', 'source_league', 'scouting_score']].head(10).to_string())

sp.to_csv('../data/scouting_profiles.csv', index=False)
print(f"\nSaved to scouting_profiles.csv")
