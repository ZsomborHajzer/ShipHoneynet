FROM python:alpine3.19 AS base

WORKDIR /app
COPY src /app

##
FROM base AS runner

CMD python -u ./VDRplayer.py --sleep=0.33 --port=50100 --TCP Hakefjord.txt