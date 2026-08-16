import urllib.request
from pathlib import Path

URL = "https://raw.githubusercontent.com/owid/energy-data/master/owid-energy-data.csv"
DEST = Path(__file__).resolve().parent / "owid-energy-data.csv"


def main():
    print("Downloading owid-energy-data.csv ...")
    urllib.request.urlretrieve(URL, DEST)
    print(f"  saved to {DEST}")


if __name__ == "__main__":
    main()
