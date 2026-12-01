const contactForm = document.querySelector('#rental_liu');
const contactStatus = document.querySelector('#contact-status');
const codeButton = document.querySelector('#vcodeImg');
const refreshButton = document.querySelector('#refreshCode');
const codeField = contactForm.elements.ycode;

const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
let code = '';

function refreshCode() {
  const values = crypto.getRandomValues(new Uint8Array(4));
  code = Array.from(values, value => alphabet[value % alphabet.length]).join('');
  codeButton.textContent = code;
  codeButton.setAttribute('aria-label', `验证码 ${code.split('').join(' ')}，点击换一张`);
  codeField.value = '';
}

codeButton.addEventListener('click', refreshCode);
refreshButton.addEventListener('click', refreshCode);
contactForm.addEventListener('reset', () => {
  refreshCode();
  contactStatus.textContent = '';
});

contactForm.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(contactForm);
  const details = [
    ['realname', '姓名'],
    ['tel', '电话'],
    ['email', '邮箱'],
    ['content', '留言信息'],
  ];
  const missing = details.find(([key]) => contactForm.elements[key].required && !values.get(key).trim());
  if (missing) {
    contactStatus.textContent = `请填写${missing[1]}。`;
    contactForm.elements[missing[0]].focus();
    return;
  }
  if (values.get('ycode').trim().toUpperCase() !== code) {
    contactStatus.textContent = '验证码不匹配，请按图片内容重新输入。';
    codeField.focus();
    return;
  }
  const lines = details.map(([key, label]) => `${label}：${values.get(key).trim()}`);
  const text = new Blob([lines.join('\n')], {type: 'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(text);
  const link = document.createElement('a');
  link.href = url;
  link.download = '爱普医疗留言草稿.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  contactStatus.textContent = '留言草稿已下载，可通过页面提供的联系方式咨询。';
  refreshCode();
});

refreshCode();
