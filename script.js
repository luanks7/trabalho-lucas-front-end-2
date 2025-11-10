/* script.js - validação e fluxo usando sessionStorage para passar dados */
(function(){
  const form = document.getElementById('userForm');
  const pathname = location.pathname.split('/').pop();

  // Email regex sugerida no enunciado
  const emailRegex = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

  function showError(id, msg){
    const el = document.getElementById('err-' + id);
    if(el) el.textContent = msg || '';
  }

  function validateFields(data){
    let ok = true;
    // nome
    if(!data.nome || data.nome.trim().length < 3 || data.nome.trim().length > 50){
      showError('nome','Nome deve ter entre 3 e 50 caracteres.');
      ok = false;
    } else showError('nome','');

    // sobrenome
    if(!data.sobrenome || data.sobrenome.trim().length < 3 || data.sobrenome.trim().length > 50){
      showError('sobrenome','Sobrenome deve ter entre 3 e 50 caracteres.');
      ok = false;
    } else showError('sobrenome','');

    // email
    if(!data.email || !emailRegex.test(data.email)){
      showError('email','E-mail inválido.');
      ok = false;
    } else showError('email','');

    // idade
    const idadeNum = Number(data.idade);
    if(!Number.isInteger(idadeNum) || idadeNum <= 0 || idadeNum >= 120){
      showError('idade','Idade deve ser inteiro entre 1 e 119.');
      ok = false;
    } else showError('idade','');

    return ok;
  }

  // Preencher o formulário se houver dados salvos
  function prefillForm(){
    const nome = sessionStorage.getItem('nome') || '';
    if(!form) return;
    form.nome.value = sessionStorage.getItem('nome') || '';
    form.sobrenome.value = sessionStorage.getItem('sobrenome') || '';
    form.email.value = sessionStorage.getItem('email') || '';
    form.idade.value = sessionStorage.getItem('idade') || '';
  }

  if(pathname === 'form.html'){
    prefillForm();
    document.getElementById('btn-reset').addEventListener('click', function(){ form.reset(); sessionStorage.clear(); });

    form.addEventListener('submit', function(e){
      e.preventDefault();
      const data = {
        nome: form.nome.value.trim(),
        sobrenome: form.sobrenome.value.trim(),
        email: form.email.value.trim(),
        idade: form.idade.value.trim()
      };

      if(!validateFields(data)) return;

      // salvar temporariamente e abrir confirmation.html
      sessionStorage.setItem('nome', data.nome);
      sessionStorage.setItem('sobrenome', data.sobrenome);
      sessionStorage.setItem('email', data.email);
      sessionStorage.setItem('idade', data.idade);

      location.href = 'confirmation.html';
    });
  }

  if(pathname === 'confirmation.html'){
    // mostrar dados
    const view = document.getElementById('dataView');
    if(!view) return;
    const data = {
      nome: sessionStorage.getItem('nome') || '',
      sobrenome: sessionStorage.getItem('sobrenome') || '',
      email: sessionStorage.getItem('email') || '',
      idade: sessionStorage.getItem('idade') || ''
    };
    view.innerHTML = '<p><strong>Nome:</strong> ' + escapeHtml(data.nome) + '</p>' +
                     '<p><strong>Sobrenome:</strong> ' + escapeHtml(data.sobrenome) + '</p>' +
                     '<p><strong>E-mail:</strong> ' + escapeHtml(data.email) + '</p>' +
                     '<p><strong>Idade:</strong> ' + escapeHtml(data.idade) + '</p>';

    document.getElementById('btn-edit').addEventListener('click', function(){
      location.href = 'form.html';
    });

    document.getElementById('btn-confirm').addEventListener('click', function(){
      // criar data.json e forçar download local (pois em site estático não há servidor)
      const payload = {
        nome: data.nome,
        sobrenome: data.sobrenome,
        email: data.email,
        idade: Number(data.idade)
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'data.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      // limpar sessão e voltar para início
      sessionStorage.clear();
      alert('Dados salvos em data.json. Você será redirecionado para a página inicial.');
      location.href = 'index.html';
    });
  }

  // small helper for safety when injecting
  function escapeHtml(str){
    if(!str) return '';
    return str.replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m]; });
  }

  // if we're on index, nothing special needed
})();