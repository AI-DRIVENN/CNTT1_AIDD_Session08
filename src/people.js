// So hai tên trong sổ: bỏ khoảng trắng hai đầu, không phân biệt hoa thường, cùng dạng Unicode.
function samePerson(a, b) {
  const clean = (s) => String(s).normalize('NFC').trim().toLowerCase();
  return clean(a) === clean(b);
}

module.exports = { samePerson };
