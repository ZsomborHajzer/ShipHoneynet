"""NMEA 0183 sentence construction for the unframed publisher channel."""


def nmea_sentence(body: str) -> str:
    """Wrap a bare ASCII body with $ and its two-digit XOR checksum."""
    checksum = 0
    for byte in body.encode("ascii"):
        checksum ^= byte
    sentence = f"${body}*{checksum:02X}"
    if len(sentence) > 80:  # Reserve two bytes for the TCP server's CR/LF.
        raise ValueError("NMEA sentence exceeds 82 bytes with CR/LF")
    return sentence
