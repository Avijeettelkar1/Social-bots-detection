"""
Generates a synthetic labeled Twitter-like dataset for bot detection.
Mirrors the structure of the Cresci-2017 / BotOrNot datasets.
"""

import pandas as pd
import numpy as np
import random
import string

np.random.seed(42)
random.seed(42)

BOT_TWEETS = [
    "Click here to win a prize! {url}",
    "Follow me for daily tips! #marketing #business {url}",
    "Retweet this to win! Limited time offer {url}",
    "Best deals today only! {url} #sale #discount",
    "You have been selected! Claim your reward {url}",
    "Make $500 daily from home! {url} #money #easy",
    "Free followers guaranteed! {url}",
    "Buy now get 50% off {url} #promo",
    "Check this out amazing deal {url} RT @friend",
    "crypto investment 1000x returns {url} #crypto #bitcoin",
    "100 free followers click here {url}",
    "Amazing product changed my life {url} #ad",
    "BREAKING NEWS click to read {url}",
    "join now limited spots available {url}",
    "i agree totally true {url}",
]

HUMAN_TWEETS = [
    "Just had the best coffee this morning, feeling great!",
    "Can't believe it's already Monday again. Where did the weekend go?",
    "Watching the game tonight, anyone else excited?",
    "Finally finished that book I've been reading for months. Highly recommend!",
    "Traffic was terrible today, took me an hour to get home.",
    "Made homemade pasta for the first time. It actually turned out great!",
    "Happy birthday to my amazing sister! Love you so much.",
    "The weather here is absolutely gorgeous today. Perfect for a walk.",
    "Just adopted a puppy. My life is now complete.",
    "Anyone else struggling with this heat wave? Stay hydrated everyone.",
    "Finished my workout. Feeling sore but accomplished.",
    "Movie was so much better than I expected. Definitely watch it.",
    "Had a great meeting today. Team is really coming together.",
    "Cooked dinner for the first time in weeks. Pretty proud of myself.",
    "Throwback to that amazing trip last summer. Need to travel again soon.",
]

BOT_USERNAMES = [
    "user{n}bot", "auto{n}tweet", "real{n}news", "free{n}follow",
    "bot{n}helper", "news{n}update", "crypto{n}alert", "deal{n}hunter",
]

HUMAN_USERNAMES = [
    "john{n}doe", "sarah{n}smith", "mike{n}jones", "emily{n}davis",
    "alex{n}wilson", "jessica{n}brown", "chris{n}taylor", "amanda{n}moore",
]

BOT_BIOS = [
    "Digital marketing expert | Follow for tips",
    "Crypto enthusiast | DM for deals",
    "News aggregator bot",
    "",
    "Follow me follow you",
    "Social media manager",
    "Get free followers DM me",
    "Latest news and updates",
    "Automated news feed",
    "",
]

HUMAN_BIOS = [
    "Coffee lover | Dog mom | Software engineer at a startup",
    "Just a regular person trying to make sense of the world",
    "Teacher by day, reader by night | she/her",
    "Foodie | Traveler | Amateur photographer",
    "Dad | Sports fan | Occasional cook",
    "Nurse | Runner | Avid bookworm",
    "Music nerd | Concert enthusiast | NYC",
    "Graphic designer | Cat dad | Coffee addict",
]


def generate_bot_account(i):
    username_template = random.choice(BOT_USERNAMES)
    n = random.randint(100, 9999)
    username = username_template.replace("{n}", str(n))
    tweet_count = random.randint(5000, 50000)
    account_age = random.randint(30, 365)
    tweets = []
    for _ in range(random.randint(3, 8)):
        t = random.choice(BOT_TWEETS)
        url = "http://" + "".join(random.choices(string.ascii_lowercase, k=8)) + ".com"
        tweets.append(t.replace("{url}", url))
    tweet_text = " ".join(tweets)

    return {
        "id": i,
        "screen_name": username,
        "name": "".join(random.choices(string.ascii_letters, k=random.randint(6, 15))),
        "description": random.choice(BOT_BIOS),
        "followers_count": random.randint(100, 5000),
        "friends_count": random.randint(3000, 50000),
        "statuses_count": tweet_count,
        "favourites_count": random.randint(0, 500),
        "listed_count": random.randint(0, 20),
        "account_age_days": account_age,
        "verified": 0,
        "has_profile_image": random.choice([0, 1]),
        "has_url": random.choice([0, 1]),
        "default_profile": random.choice([0, 1]),
        "geo_enabled": 0,
        "tweet_text": tweet_text,
        "label": 1,  # bot
    }


def generate_human_account(i):
    username_template = random.choice(HUMAN_USERNAMES)
    n = random.randint(1, 99)
    username = username_template.replace("{n}", str(n) if random.random() > 0.5 else "")
    tweet_count = random.randint(200, 8000)
    account_age = random.randint(365, 3650)
    tweets = random.sample(HUMAN_TWEETS, k=random.randint(3, 6))
    tweet_text = " ".join(tweets)

    return {
        "id": i,
        "screen_name": username,
        "name": random.choice(["John Smith", "Sarah Lee", "Mike Davis", "Emily Chen",
                                "Alex Johnson", "Jessica Brown", "Chris Wilson", "Amanda Taylor"]),
        "description": random.choice(HUMAN_BIOS),
        "followers_count": random.randint(100, 2000),
        "friends_count": random.randint(100, 1500),
        "statuses_count": tweet_count,
        "favourites_count": random.randint(500, 20000),
        "listed_count": random.randint(0, 50),
        "account_age_days": account_age,
        "verified": random.choice([0, 0, 0, 1]),
        "has_profile_image": 1,
        "has_url": random.choice([0, 1]),
        "default_profile": 0,
        "geo_enabled": random.choice([0, 1]),
        "tweet_text": tweet_text,
        "label": 0,  # human
    }


def generate_dataset(n_bots=2000, n_humans=2000, output_path="dataset.csv"):
    records = []
    for i in range(n_bots):
        records.append(generate_bot_account(i))
    for i in range(n_bots, n_bots + n_humans):
        records.append(generate_human_account(i))

    df = pd.DataFrame(records)
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    df.to_csv(output_path, index=False)
    print(f"Dataset saved to {output_path}: {len(df)} records ({n_bots} bots, {n_humans} humans)")
    return df


if __name__ == "__main__":
    generate_dataset()
