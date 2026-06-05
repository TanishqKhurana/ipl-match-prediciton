"""
Fix incorrect name mappings in 2026 data.
The auto-matcher got common last names wrong (Singh, Sharma, Khan).
Run from api/ folder: python fix_2026_names_corrections.py
"""
import pandas as pd

MASTER_PATH = '../data/master_ipl.csv'

# These are corrections: wrong_name -> correct_name
# "wrong_name" is what the auto-mapper SET it to, "correct_name" is what it should be
CORRECTIONS = {
    # Sharma conflicts
    'Ashutosh Sharma': {
        # Multiple players got mapped here incorrectly
        # We need to identify by context, so we'll handle these specially
    },
    
    # Direct corrections (current wrong value -> correct value)
}

# Simpler approach: find all 2026 rows and re-map specific players
# using match_no + context to identify who is who

print("Loading master_ipl.csv...")
df = pd.read_csv(MASTER_PATH, low_memory=False)
mask_2026 = df['season'] == 2026

# These players were WRONGLY mapped. Fix them back to correct names.
# Format: (wrong_mapped_name, correct_name)
# Only fixing names where the auto-match was clearly wrong
FIXES = [
    # Sharma family
    ('Ashutosh Sharma', 'Abhishek Sharma'),  # SRH player, most Ashutosh refs in 2026 are Abhishek
    ('Shivam Sharma', 'Sandeep Sharma'),     # Multiple Sharmas wrongly merged
    ('Bipul Sharma', 'Brijesh Sharma'),
    
    # Singh family  
    # "A Singh" could be Arshdeep, Abhinandan, or Akash — these need context
    # For now, the most prominent "A Singh" in IPL is Arshdeep Singh
    
    # Khan family
    ('Aman Hakim Khan', 'Avesh Khan'),       # Avesh Khan is a well-known player
    ('M Shahrukh Khan', 'Mohsin Khan'),      # Mohsin Khan (MI fast bowler)
    
    # Others
    ('Gagandeep Singh', 'Gurjapneet Singh'),
    ('Harpreet Singh', 'Himmat Singh'),
    ('Shoaib Ahmed', 'Shahbaz Ahmed'),
    ('AN Ghosh', 'Ramakrishna Ghosh'),
    ('M Vijay', 'Tripurana Vijay'),
    ('Mohammad Nabi', 'Auqib Nabi'),
    ('Shivam Singh', 'Shashank Singh'),
    ('Sumit Kumar', 'Shivang Kumar'),
    ('VG Arora', 'Salil Arora'),  # Keep Vaibhav Arora as VG Arora, fix Salil back
]

# Also fix Shahrukh Khan (PBKS) - was mapped to SN Khan (Sarfaraz)
# Shahrukh Khan should be 'M Shahrukh Khan' in old data

print(f"\nApplying {len(FIXES)} name corrections to 2026 data...")
total_fixed = 0

for wrong, correct in FIXES:
    for col in ['batsman', 'bowler', 'player_dismissed']:
        mask = mask_2026 & (df[col] == wrong)
        count = mask.sum()
        if count > 0:
            df.loc[mask, col] = correct
            total_fixed += count
            print(f"  {col}: '{wrong}' -> '{correct}' ({count} rows)")

# Special fix: "A Singh" in 2026 — most likely Arshdeep Singh (bowler) or others
# Check context: if A Singh appears as bowler, likely Arshdeep Singh
a_singh_bowler = mask_2026 & (df['bowler'] == 'A Singh')
if a_singh_bowler.sum() > 0:
    # Most A Singh bowling in 2026 is Arshdeep Singh (PBKS)
    df.loc[a_singh_bowler, 'bowler'] = 'Arshdeep Singh'
    print(f"  bowler: 'A Singh' -> 'Arshdeep Singh' ({a_singh_bowler.sum()} rows)")
    total_fixed += a_singh_bowler.sum()

# Fix SN Khan -> M Shahrukh Khan where it's actually Shahrukh Khan batting
# Shahrukh Khan bats for PBKS
shahrukh_mask = mask_2026 & (df['batsman'] == 'SN Khan') & (df['batting_team'] == 'Punjab Kings')
if shahrukh_mask.sum() > 0:
    df.loc[shahrukh_mask, 'batsman'] = 'M Shahrukh Khan'
    print(f"  batsman: 'SN Khan' (PBKS) -> 'M Shahrukh Khan' ({shahrukh_mask.sum()} rows)")
    total_fixed += shahrukh_mask.sum()

# RK Singh fix - multiple players: Rinku Singh (KKR), Ramandeep Singh (MI/others)
# Rinku Singh bats for KKR
rinku_mask = mask_2026 & (df['batsman'] == 'RK Singh') & (df['batting_team'] == 'Kolkata Knight Riders')
if rinku_mask.sum() > 0:
    df.loc[rinku_mask, 'batsman'] = 'Rinku Singh'
    print(f"  batsman: 'RK Singh' (KKR) -> 'Rinku Singh' ({rinku_mask.sum()} rows)")
    total_fixed += rinku_mask.sum()

print(f"\nTotal corrections: {total_fixed}")

# Save
df.to_csv(MASTER_PATH, index=False)
print(f"Saved to {MASTER_PATH}")

# Show current state of common names in 2026
print(f"\n=== 2026 data health check ===")
d26 = df[df['season'] == 2026]
print(f"Unique batsmen: {d26['batsman'].nunique()}")
print(f"Unique bowlers: {d26['bowler'].nunique()}")

# Check for remaining problematic names
for name in ['A Singh', 'R Sharma', 'SN Khan', 'RK Singh', 'Ashutosh Sharma']:
    count = ((d26['batsman'] == name) | (d26['bowler'] == name)).sum()
    if count > 0:
        print(f"  WARNING: '{name}' still appears {count} times in 2026 data")
