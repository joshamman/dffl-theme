#!/bin/sh
# The log page's three addresses, on a preview: sh log-check.sh http://127.0.0.1:8941
B=$1/wp-json/dffl/v1; J='Content-Type: application/json'
post(){ printf '%s: ' "$1"; curl -s -m 30 -X POST -H "$J" ${4:+-H "$4"} -d "$3" -w ' [%{http_code}]\n' "$B/$2" | cut -c1-260; }
post 'too short, 400' log-steve '{"q":"a"}'
post 'tags only, 400' log-steve '{"q":"<b></b><i></i>"}'
post 'too long, 400' log-steve "{\"q\":\"$(printf 'a%.0s' $(seq 1 301))\"}"
post 'other site, 403' log-steve '{"q":"big weight box"}' 'Origin: https://example.com'
post 'bad key or no network, 503' log-steve '{"q":"big weight box","now":["no","date",{"x":1}]}'
post 'page kept' log-made '{"from":"dffl","levels":"who2 weight4 gas0","lay":{"p":[[{"t":"line","k":"Date","x":0,"w":3,"h":9}],[]]}}'
post 'from a photo of a paper page' log-made '{"from":"paper","lay":{"p":[[{"t":"line","k":"Date","x":0,"w":3,"h":9}],[]]}}'
post 'a row of boxes' log-made '{"from":"paper","lay":{"p":[[{"t":"cells","l":"Mine","o":["date~Date","depth~Max depth|ft","bad~My secret"],"q":["10","20","x"],"x":0,"w":12,"h":7},{"t":"notes","k":"more","x":0,"w":12,"h":9},{"t":"box","s":"plan","x":0,"w":6,"h":20}],[]]}}'
post 'own words become dots' log-made '{"from":"evilword","levels":"who9 <b>","lay":{"per":"9","p":[[{"t":"line","l":"My secret","x":999}],[]]}}'
post 'nothing of ours' log-made '{"lay":{"p":[[{"t":"<script>"}],[]]}}'
post 'not a page' log-made '{"lay":"x"}'
post 'other site, 403' log-made '{"lay":{}}' 'Origin: https://example.com'
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13; do curl -s -X POST -H "$J" -d '{"from":"easy","lay":{"p":[[{"t":"line","k":"Date"}],[]]}}' "$B/log-made"; done; echo
printf 'used: '; curl -si "$B/log-used" | grep -i 'cache-control\|^{'
