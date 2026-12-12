FROM python:alpine3.19 AS base

WORKDIR /app
COPY src /app
RUN pip install pynmea2
RUN pip install numpy
RUN pip install websockets
RUN pip install asyncio
RUN pip install dotenv

RUN addgroup -g 2000 vdr && \
    adduser -S -s /bin/ash -u 2000 -D -g 2000 vdr

## 
FROM base AS runner

USER vdr:vdr
CMD python -u ./VDRreceiver.py