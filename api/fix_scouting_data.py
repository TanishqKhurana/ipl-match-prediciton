"""
Fix scouting_profiles.csv data quality issues:
1. Set source_league for IPL players (currently NaN)
2. Fix mistagged bilateral series players
3. Flag suspicious nationality values
"""
import pandas as pd

df = pd.read_csv('../data/scouting_profiles.csv')
print(f"Loaded {len(df)} profiles")
print(f"Before fix — source_league value counts:")
print(df['source_league'].value_counts(dropna=False).head(10))
print()

# Also load career info to cross-reference IPL players
try:
    career = pd.read_csv('../data/player_career_info.csv')
    ipl_players = set(career['player'].unique())
    print(f"Loaded {len(ipl_players)} IPL players from career info")
except:
    ipl_players = set()
    print("Warning: Could not load player_career_info.csv, using fallback logic")

# ── FIX 1: Bilateral series → IPL ──
# These are not real franchise leagues
BILATERAL_SERIES = [
    'Sri Lanka in Australia T20I Series',
    # Add any other bilateral series names you find here
]

for series in BILATERAL_SERIES:
    mask = df['source_league'] == series
    count = mask.sum()
    if count > 0:
        # If the player is in IPL career data, tag as IPL
        # Otherwise tag based on nationality
        for idx in df[mask].index:
            player = df.at[idx, 'player']
            if player in ipl_players:
                df.at[idx, 'source_league'] = 'IPL'
            elif df.at[idx, 'nationality'] == 'Indian':
                df.at[idx, 'source_league'] = 'IPL'
            else:
                # Overseas player mistagged — try to keep their actual league
                df.at[idx, 'source_league'] = 'International'
        print(f"Fixed {count} players from '{series}'")

# ── FIX 2: NaN source_league → IPL or Domestic ──
nan_mask = df['source_league'].isna()
nan_count = nan_mask.sum()
print(f"\n{nan_count} players with NaN source_league")

for idx in df[nan_mask].index:
    player = df.at[idx, 'player']
    nationality = df.at[idx, 'nationality']
    status = df.at[idx, 'status']
    price = df.at[idx, 'price_cr']
    
    if player in ipl_players:
        df.at[idx, 'source_league'] = 'IPL'
    elif pd.notna(price) and price > 0:
        # Has an auction price → was in IPL auction
        df.at[idx, 'source_league'] = 'IPL'
    elif nationality == 'Indian':
        df.at[idx, 'source_league'] = 'IPL'
    else:
        df.at[idx, 'source_league'] = 'International'

print(f"Fixed {nan_count} NaN source_league values")

# ── FIX 3: Flag suspicious nationality values ──
# Known overseas players who might be tagged as Indian
print("\n=== Checking for suspicious nationality tags ===")
KNOWN_OVERSEAS = [
    'A Flintoff', 'AD Hales', 'AJ Finch', 'AB de Villiers',
    'BA Stokes', 'CH Gayle', 'DA Warner', 'DJ Bravo',
    'GJ Maxwell', 'JC Buttler', 'KA Pollard', 'KS Williamson',
    'SR Watson', 'TA Boult', 'K Rabada', 'Rashid Khan',
]

flagged = 0
for name in KNOWN_OVERSEAS:
    row = df[df['player'] == name]
    if len(row) > 0 and row.iloc[0]['nationality'] == 'Indian':
        print(f"  WRONG: {name} tagged as Indian (should be Overseas)")
        df.loc[df['player'] == name, 'nationality'] = 'Overseas'
        flagged += 1

# Also flag any "Indian" player in overseas-only leagues who isn't in IPL career data
suspicious_leagues = ['NatWest T20 Blast', 'Big Bash League', 'CSA T20 Challenge', 
                      'Super Smash', 'Cricket Ireland Inter-Provincial Twenty20 Trophy']
for lg in suspicious_leagues:
    mask = (df['source_league'] == lg) & (df['nationality'] == 'Indian')
    suspects = df[mask]
    for idx, row in suspects.iterrows():
        if row['player'] not in ipl_players:
            # Indian player in overseas league who never played IPL — likely wrong nationality
            df.at[idx, 'nationality'] = 'Overseas'
            flagged += 1

print(f"Fixed {flagged} nationality mismatches")

# ── Summary ──
print("\n=== After fix — source_league value counts ===")
print(df['source_league'].value_counts().head(15))
print()
print("=== After fix — nationality counts ===")
print(df['nationality'].value_counts())
print()

# Indian breakdown
indian = df[df['nationality'] == 'Indian']
print(f"=== Indian players by source_league (after fix) ===")
print(indian['source_league'].value_counts())

# Save
df.to_csv('../data/scouting_profiles.csv', index=False)
print(f"\nSaved fixed data to scouting_profiles.csv")
