"""Exhaustive CRC experiment, MSB first, zero initial remainder."""

GENERATOR = 0x11021
DEGREE = GENERATOR.bit_length() - 1
WIDTH = DEGREE + 2


def remainder(bits):
    """Divide a nonnegative bit polynomial by GENERATOR over GF(2)."""
    if bits < 0:
        raise ValueError("Expected a nonnegative integer")
    while bits.bit_length() > DEGREE:
        shift = bits.bit_length() - 1 - DEGREE
        bits ^= GENERATOR << shift
    return bits


def encode(message):
    padded = message << DEGREE
    return padded | remainder(padded)


def undetected_errors():
    for mask in range(1, 1 << WIDTH):
        if remainder(mask) == 0:
            yield mask


if __name__ == "__main__":
    missed = list(undetected_errors())
    print(f"Undetected errors: {len(missed)} / {(1 << WIDTH) - 1}")
    for mask in missed:
        print(f"{mask:0{WIDTH}b}")
