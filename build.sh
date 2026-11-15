#!/bin/sh
# Copies index.html to find.html, future.html, ... so clean addresses (tricitiesvolunteer.ca/find) work on GitHub Pages.
# Each city page also gets its own title, description and canonical address, so Google can list it.
# Run after every change to index.html.
cd "$(dirname "$0")"
for page in find future beyond guide; do
  sed -e "s#<meta property=\"og:url\" content=\"https://tricitiesvolunteer.ca/\">#<meta property=\"og:url\" content=\"https://tricitiesvolunteer.ca/$page\">#" \
      -e "s#<link rel=\"canonical\" href=\"https://tricitiesvolunteer.ca/\">#<link rel=\"canonical\" href=\"https://tricitiesvolunteer.ca/$page\">#" index.html > "$page.html"
done
city() {  # slug, name
  T="Teen Volunteer Opportunities in $2, BC | Tri-Cities Volunteer Finder"
  D="Youth volunteer opportunities in $2, BC for teens, from city programs, libraries and nonprofits. Every listing is checked against the organization's own website."
  sed -e "s#^<title>.*#<title>$T</title>#" \
      -e "s#^<meta name=\"description\" content=.*#<meta name=\"description\" content=\"$D\">#" \
      -e "s#^<meta property=\"og:title\" content=.*#<meta property=\"og:title\" content=\"$T\">#" \
      -e "s#^<meta property=\"og:description\" content=.*#<meta property=\"og:description\" content=\"$D\">#" \
      -e "s#^<meta name=\"twitter:title\" content=.*#<meta name=\"twitter:title\" content=\"$T\">#" \
      -e "s#^<meta name=\"twitter:description\" content=.*#<meta name=\"twitter:description\" content=\"$D\">#" \
      -e "s#<meta property=\"og:url\" content=\"https://tricitiesvolunteer.ca/\">#<meta property=\"og:url\" content=\"https://tricitiesvolunteer.ca/$1\">#" \
      -e "s#<link rel=\"canonical\" href=\"https://tricitiesvolunteer.ca/\">#<link rel=\"canonical\" href=\"https://tricitiesvolunteer.ca/$1\">#" index.html > "$1.html"
}
city coquitlam "Coquitlam"
city port-coquitlam "Port Coquitlam"
city port-moody "Port Moody"
# The 404 page must not be indexed or claim the home page as its canonical
sed -e '/<link rel="canonical"/d' -e 's#<meta name="theme-color"#<meta name="robots" content="noindex">\n<meta name="theme-color"#' index.html > 404.html
