import unittest

from crc import WIDTH, encode, remainder, undetected_errors


class TestCRC(unittest.TestCase):
    def test_known_vector(self):
        self.assertEqual(encode(1), 0x11021)

    def test_single_bit_errors(self):
        for message in range(4):
            frame = encode(message)
            self.assertEqual(remainder(frame), 0)
            for bit in range(WIDTH):
                self.assertNotEqual(remainder(frame ^ (1 << bit)), 0)

    def test_exhaustive_search(self):
        self.assertEqual(list(undetected_errors()), [0x11021, 0x22042, 0x33063])
