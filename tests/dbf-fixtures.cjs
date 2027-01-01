// One CP932 character field followed by a memo reference to block 1.
function japaneseDbf(version = 0x8B) {
  const bytes = Buffer.alloc(97 + 19);
  bytes[0] = version;
  bytes[29] = 0x7B;
  bytes.writeUInt32LE(1, 4);
  bytes.writeUInt16LE(97, 8);
  bytes.writeUInt16LE(19, 10);
  bytes.write('8e8196bc00ff', 32, 'hex'); // 氏名, NUL, unused byte
  bytes[43] = 0x43;
  bytes[48] = 8;
  bytes.write('NOTE', 64);
  bytes[75] = 0x4D;
  bytes[80] = 10;
  bytes[96] = 0x0D;
  bytes[97] = 0x20;
  bytes.write('8e52936391be9859', 98, 'hex'); // 山田太郎
  bytes.write('1'.padStart(10), 106);
  return bytes;
}

function dbaseIVMemo(text = 'Hello dBASE IV memo', blockSize = 512) {
  const offset = blockSize || 512;
  const body = Buffer.from(text);
  const bytes = Buffer.alloc(offset + 8 + body.length + 4);
  bytes.writeUInt16LE(blockSize, 20);
  bytes.write('ffff0800', offset, 'hex');
  bytes.writeUInt32LE(8 + body.length, offset + 4);
  body.copy(bytes, offset + 8);
  bytes.write('JUNK', offset + 8 + body.length);
  return bytes;
}

module.exports = { japaneseDbf, dbaseIVMemo };
