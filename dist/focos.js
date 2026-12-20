// Curadoria editorial: versículos que respondem diretamente à pergunta de cada leitura.
// A numeração e o texto permanecem os da tradução escolhida.
const lessonFocus=[
 [[ [1,26,28] ],'Deus cria o ser humano à sua imagem, concedendo dignidade e uma responsabilidade na criação.'],
 [[ [2,15,18] ],'O propósito original une cuidado da criação, confiança em Deus e relacionamento.'],
 [[ [3,5,8],[3,9,13] ],'A tentativa de independência de Deus conduz à desobediência, à vergonha e à ruptura das relações.'],
 [[ [4,6,7],[4,9,10] ],'Deus confronta Caim antes do crime e o responsabiliza pelo irmão.'],
 [[ [12,2,3] ],'A promessa de Deus a Abraão não termina nele: alcança as famílias da terra.'],
 [[ [3,7,10] ],'Deus vê, ouve e conhece o sofrimento, e chama Moisés para participar da libertação.'],
 [[ [20,2,3],[20,12,17] ],'A libertação vem antes dos mandamentos; a liberdade recebida tem direção e responsabilidade.'],
 [[ [34,6,7] ],'O próprio Deus revela seu caráter: misericordioso, fiel, paciente e justo.'],
 [[ [139,1,4],[139,13,14] ],'Deus conhece a pessoa por inteiro, inclusive sua formação e seus pensamentos.'],
 [[ [6,8,8] ],'A resposta de Deus une justiça, misericórdia e humildade diante dele.'],
 [[ [11,1,4],[11,8,9] ],'O amor de Deus confronta a infidelidade de Israel sem abandonar a compaixão.'],
 [[ [42,3,6],[42,7,7] ],'Jó reconhece os limites do seu conhecimento; Deus reprova a explicação dos amigos.'],
 [[ [31,33,34] ],'A nova aliança anuncia a lei interiorizada, o conhecimento de Deus e o perdão.'],
 [[ [1,1,3],[1,14,14],[1,18,18] ],'João apresenta Jesus como a Palavra divina que se tornou humana e revela o Pai.'],
 [[ [1,14,15],[1,17,17] ],'Jesus anuncia o Reino de Deus e chama à fé, ao arrependimento e ao discipulado.'],
 [[ [2,5,7],[2,9,12] ],'O sinal da cura revela a autoridade de Jesus para perdoar pecados.'],
 [[ [15,20,24],[15,31,32] ],'O pai recebe o filho que retorna e confronta a postura do irmão mais velho.'],
 [[ [3,23,26] ],'Todos pecaram; a justificação é oferecida pela graça, por meio da obra de Cristo.'],
 [[ [20,27,31] ],'O encontro com Tomé e a conclusão do Evangelho ligam a ressurreição à identidade de Jesus e à fé.'],
 [[ [2,8,10] ],'A salvação é presente de Deus recebido pela fé; as boas obras são consequência, não pagamento.'],
 [[ [2,36,38] ],'Diante do anúncio de Jesus como Senhor e Cristo, a resposta é arrependimento e batismo.'],
 [[ [5,16,16],[5,22,25] ],'A vida conduzida pelo Espírito torna-se visível no caráter e na conduta.'],
 [[ [1,8,9],[2,1,2] ],'Reconhecer o pecado e confiar na obra de Jesus abre caminho ao perdão.'],
 [[ [6,9,13] ],'Jesus ensina a orar ao Pai, buscando sua vontade, sustento, perdão e proteção.'],
 [[ [7,24,27] ],'O fundamento da vida se revela quando a palavra de Jesus é praticada, não apenas ouvida.'],
 [[ [10,33,37] ],'O samaritano demonstra amor ao próximo por meio de ação concreta, sem limitar o cuidado ao próprio grupo.'],
 [[ [18,15,17],[18,32,35] ],'Jesus ensina a tratar as ofensas e a oferecer misericórdia em resposta ao perdão recebido.'],
 [[ [6,21,24],[6,33,33] ],'O tesouro revela a lealdade do coração; Jesus chama a buscar primeiro o Reino de Deus.'],
 [[ [2,42,47] ],'Os primeiros discípulos vivem a fé no ensino, na oração, na comunhão e na partilha.'],
 [[ [28,18,20] ],'A autoridade de Jesus fundamenta a missão de fazer discípulos e ensinar sua palavra.'],
 [[ [21,3,5],[21,7,8] ],'A promessa bíblica é a presença de Deus, a restauração da criação e a realidade do juízo.'],
 [[ [15,4,5],[15,9,12] ],'A vida frutífera depende de permanecer em Jesus, viver em seu amor e amar uns aos outros.']
];
const foundationFocus=[
 [ [[1,26,28]],'Deus é o Criador e confere dignidade e propósito à humanidade.'],
 [ [[3,23,26]],'A condição humana é a separação causada pelo pecado; Deus oferece reconciliação em Cristo.'],
 [ [[14,6,6]],'Jesus se identifica como o único caminho ao Pai.'],
 [ [[21,3,5]],'A esperança da nova criação é viver na presença de Deus, sem morte nem sofrimento.']
];
function attachStudyFocus(spec, focus){return focus?{...spec,focus:{ranges:focus[0],reason:focus[1]}}:spec}
function focusLabel(spec){if(!spec.focus)return '';let label=spec.focus.ranges.map(([ch,start,end])=>ch+':'+start+(start===end?'':'–'+end)).join('; ');return '<div class="verse-focus-note"><span class="verse-focus-tag">Versículos-chave · '+esc(label)+'</span><p>'+esc(spec.focus.reason)+'</p><small>O destaque em dourado indica a ligação com a pergunta do estudo, sem alterar o texto bíblico.</small></div>'}
function isStudyFocus(spec,ch,n){return !!spec.focus?.ranges.some(([chapter,start,end])=>chapter===ch&&n>=start&&n<=end)}
function renderVerse(spec,ch,n,t){let important=isStudyFocus(spec,ch,n);return '<p class="verse'+(important?' verse-important':'')+'"><sup>'+n+'</sup> '+(t===undefined?'<span class="missing">Não consta nesta numeração.</span>':important?'<mark class="verse-mark">'+esc(t)+'</mark>':esc(t))+'</p>'}
// Índices de frases de síntese escolhidas no parágrafo de análise de cada tema.
const analysisFocusSentence=[0,0,1,2,0,1,2,1,0,2,1,1,1,1,0,1,1,0,3,0,1,0,0,0,2,2,1,1,0,0,0,0];
function emphasizeAnalysis(text,id){let sentences=text.split(/(?<=\.) /),i=analysisFocusSentence[id-1];return sentences.map((s,j)=>j===i?'<strong class="analysis-emphasis">'+esc(s)+'</strong>':esc(s)).join(' ')}
