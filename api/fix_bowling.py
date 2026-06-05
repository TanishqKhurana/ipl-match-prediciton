"""
Fix bowling_category in scouting_profiles using player_metadata's bowling_style.
Also makes player_type filtering more inclusive.
"""
import pandas as pd

sp = pd.read_csv('../data/scouting_profiles.csv')
pm = pd.read_csv('../data/player_metadata.csv')

print(f"Scouting profiles: {len(sp)}")
print(f"Player metadata: {len(pm)}")
print(f"Before — bowling_category null: {sp['bowling_category'].isna().sum()}")
print(f"Before — bowling_category distribution:")
print(sp['bowling_category'].value_counts(dropna=False))
print()

# Build bowling style mapping from metadata
# bowling_style examples: "Right-arm fast", "Legbreak", "Right-arm offbreak",
# "Left-arm fast-medium", "Slow left-arm orthodox", "Left-arm wrist spin", etc.

def classify_bowling(style, btype):
    """Map bowling_style/bowling_type to a bowling_category."""
    if pd.isna(style) and pd.isna(btype):
        return None
    
    s = str(style).lower() if pd.notna(style) else ''
    t = str(btype).lower() if pd.notna(btype) else ''
    combined = s + ' ' + t
    
    # Leg spin / wrist spin
    if any(x in combined for x in ['legbreak', 'leg break', 'leg-break', 'wrist spin', 'left-arm unorthodox', 'left-arm chinaman']):
        return 'Leg Spin'
    
    # Off spin / orthodox spin
    if any(x in combined for x in ['offbreak', 'off break', 'off-break', 'left-arm orthodox', 'slow left-arm', 'finger spin']):
        return 'Off Spin'
    
    # Generic spin (can't determine leg vs off)
    if 'spin' in combined and 'fast' not in combined:
        return 'Spin'
    
    # Fast / pace
    if any(x in combined for x in ['fast', 'medium', 'pace', 'seam']):
        return 'Fast'
    
    return None

# Map metadata bowling styles
style_map = {}
for _, row in pm.iterrows():
    cat = classify_bowling(row.get('bowling_style'), row.get('bowling_type'))
    if cat:
        style_map[row['player']] = cat

print(f"Classified {len(style_map)} players from metadata")
print(f"  Fast: {sum(1 for v in style_map.values() if v == 'Fast')}")
print(f"  Leg Spin: {sum(1 for v in style_map.values() if v == 'Leg Spin')}")
print(f"  Off Spin: {sum(1 for v in style_map.values() if v == 'Off Spin')}")
print(f"  Spin (generic): {sum(1 for v in style_map.values() if v == 'Spin')}")
print()

# Apply to scouting profiles — only fill where currently null
filled = 0
for idx, row in sp.iterrows():
    if pd.isna(row['bowling_category']) and row['player'] in style_map:
        sp.at[idx, 'bowling_category'] = style_map[row['player']]
        filled += 1

print(f"Filled {filled} missing bowling_category values from metadata")

# For bowlers/all-rounders who STILL have no bowling_category,
# try to classify from their bowling stats
# If they have wickets but no category, classify based on economy
# (pace bowlers typically have higher economy than spinners)
still_null = sp[
    (sp['bowling_category'].isna()) & 
    (sp['player_type'].isin(['Bowler', 'All-Rounder'])) &
    (sp['bowl_wickets'].notna()) & 
    (sp['bowl_wickets'] > 0)
]
print(f"\nBowlers/ARs still without category: {len(still_null)}")

# We can't reliably guess pace vs spin from stats alone,
# so we'll tag them as "Uncategorized" rather than guess wrong
for idx in still_null.index:
    sp.at[idx, 'bowling_category'] = 'Uncategorized'

print(f"Tagged {len(still_null)} remaining bowlers as 'Uncategorized'")

# Final distribution
print(f"\nAfter fix — bowling_category distribution:")
print(sp['bowling_category'].value_counts(dropna=False))

# Save
sp.to_csv('../data/scouting_profiles.csv', index=False)
print(f"\nSaved to scouting_profiles.csv")

# Also print some sample leg spinners to verify
print(f"\n=== Leg Spin players after fix ===")
legs = sp[sp['bowling_category'] == 'Leg Spin']
print(f"Total: {len(legs)}")
print(legs[['player', 'nationality', 'player_type', 'scouting_score']].head(20).to_string())
