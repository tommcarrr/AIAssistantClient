(function(r,s){typeof exports=="object"&&typeof module<"u"?module.exports=s():typeof define=="function"&&define.amd?define(s):(r=typeof globalThis<"u"?globalThis:r||self,r.ChatWidget=s())})(this,function(){"use strict";var T=Object.defineProperty;var L=(r,s,c)=>s in r?T(r,s,{enumerable:!0,configurable:!0,writable:!0,value:c}):r[s]=c;var d=(r,s,c)=>L(r,typeof s!="symbol"?s+"":s,c);const r={ROOT:"chat-widget-root",CONTAINER:"chat-widget-container",STYLES:"chat-widget-styles"},s={CONTAINER:"chat-widget-container",ICON:"chat-widget-icon",PANEL:"chat-widget-panel",HEADER:"chat-widget-header",TITLE:"chat-widget-title",MESSAGES:"chat-widget-messages",THINKING:"chat-widget-thinking",THINKING_DOT:"chat-widget-thinking-dot",INPUT_CONTAINER:"chat-widget-input-container",INPUT:"chat-widget-input",CLOSE_BTN:"chat-widget-close-btn",FULLSCREEN_BTN:"chat-widget-fullscreen-btn"},c={OPEN_CHAT:"Open chat widget",CLOSE_CHAT:"Close chat",TOGGLE_FULLSCREEN:"Toggle fullscreen",MESSAGE_INPUT:"Message input"},g={primaryColor:"#007bff",backgroundColor:"#ffffff",textColor:"#333333",userMessageColor:"#007bff",botMessageColor:"#f1f3f4",headerColor:"#007bff",fontFamily:'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',borderRadius:12};class C{constructor(){d(this,"container",null);d(this,"shadowRoot",null);d(this,"icon",null);d(this,"panel",null);d(this,"theme",{})}render(e){this.container||(e.theme&&(this.theme={...e.theme}),this.createContainer(e.position),this.createIcon(),this.createPanel(e.title),this.attachStyles())}createContainer(e){this.container=document.createElement("div"),this.container.id=r.ROOT,document.body.appendChild(this.container),this.shadowRoot=this.container.attachShadow({mode:"open"});const t=document.createElement("div");t.className=`${s.CONTAINER} chat-widget-${e}`,t.id=r.CONTAINER,this.shadowRoot.appendChild(t)}createIcon(){var e;this.icon=document.createElement("div"),this.icon.className=s.ICON,this.icon.innerHTML=`
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2Z" fill="currentColor"/>
      </svg>
    `,this.icon.setAttribute("role","button"),this.icon.setAttribute("aria-label",c.OPEN_CHAT),this.icon.setAttribute("tabindex","0"),(e=this.getInnerContainer())==null||e.appendChild(this.icon)}createPanel(e){var t;this.panel=document.createElement("div"),this.panel.className=s.PANEL,this.panel.innerHTML=`
      <div class="${s.HEADER}">
        <h3 class="${s.TITLE}">${this.escapeHtml(e)}</h3>
        <div class="chat-widget-header-actions">
          <button class="${s.FULLSCREEN_BTN}" aria-label="${c.TOGGLE_FULLSCREEN}" title="${c.TOGGLE_FULLSCREEN}">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 2H6V4H4V6H2V2ZM10 2H14V6H12V4H10V2ZM2 10H4V12H6V14H2V10ZM12 12V10H14V14H10V12H12Z" fill="currentColor"/>
            </svg>
          </button>
          <button class="${s.CLOSE_BTN}" aria-label="${c.CLOSE_CHAT}" title="${c.CLOSE_CHAT}">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.6 3.4L10 6L12.6 8.6L11.2 10L8.6 7.4L6 10L3.4 7.4L6 4.8L3.4 2.2L4.8 0.8L7.4 3.4L10 0.8L12.6 3.4Z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="${s.MESSAGES}" role="log" aria-live="polite"></div>
      <div class="${s.THINKING}" style="display: none;">
        <span class="${s.THINKING_DOT}"></span>
        <span class="${s.THINKING_DOT}"></span>
        <span class="${s.THINKING_DOT}"></span>
      </div>
      <div class="${s.INPUT_CONTAINER}">
        <textarea 
          class="${s.INPUT}" 
          placeholder="Type your message..."
          rows="1"
          aria-label="${c.MESSAGE_INPUT}"
        ></textarea>
        <button class="chat-widget-send-btn" aria-label="Send message" title="Send message">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 10L18 2L10 18L8 11L2 10Z" fill="currentColor"/>
          </svg>
        </button>
      </div>
    `,(t=this.getInnerContainer())==null||t.appendChild(this.panel)}getThemeVariables(){const e=this.theme;return`
      --primary-color: ${e.primaryColor||g.primaryColor};
      --background-color: ${e.backgroundColor||g.backgroundColor};
      --text-color: ${e.textColor||g.textColor};
      --user-message-color: ${e.userMessageColor||g.userMessageColor};
      --bot-message-color: ${e.botMessageColor||g.botMessageColor};
      --header-color: ${e.headerColor||g.headerColor};
      --font-family: ${e.fontFamily||g.fontFamily};
      --border-radius: ${e.borderRadius!==void 0?e.borderRadius+"px":g.borderRadius+"px"};
    `}attachStyles(){if(!this.shadowRoot||this.shadowRoot.getElementById(r.STYLES))return;const e=document.createElement("style");e.id=r.STYLES,e.textContent=`
      .chat-widget-container {
        position: fixed;
        z-index: 9999;
        font-family: var(--font-family);
        ${this.getThemeVariables()}
      }
      
      .chat-widget-container.chat-widget-bottom-right {
        bottom: 20px;
        right: 20px;
      }
      
      .chat-widget-container.chat-widget-bottom-left {
        bottom: 20px;
        left: 20px;
      }
      
      .chat-widget-container.chat-widget-top-right {
        top: 20px;
        right: 20px;
      }
      
      .chat-widget-container.chat-widget-top-left {
        top: 20px;
        left: 20px;
      }
      
      .chat-widget-icon {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: var(--primary-color);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: all 0.3s ease;
      }
      
      .chat-widget-icon:hover {
        transform: scale(1.05);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
      }
      
      .chat-widget-icon:focus {
        outline: 2px solid #0056b3;
        outline-offset: 2px;
      }
      
      .chat-widget-panel {
        width: 380px;
        height: 600px;
        background: var(--background-color);
        border-radius: var(--border-radius);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
        display: none;
        flex-direction: column;
        overflow: hidden;
      }
      
      .chat-widget-header {
        background: var(--header-color);
        color: white;
        padding: 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .chat-widget-title {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
      }
      
      .chat-widget-header-actions {
        display: flex;
        gap: 8px;
      }
      
      .chat-widget-header-actions button {
        background: transparent;
        border: none;
        color: white;
        cursor: pointer;
        padding: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        transition: background 0.2s;
      }
      
      .chat-widget-header-actions button:hover {
        background: rgba(255, 255, 255, 0.1);
      }
      
      .chat-widget-messages {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        background: #f8f9fa;
      }
      
      .chat-message {
        margin-bottom: 12px;
        max-width: 80%;
        word-wrap: break-word;
        display: flex;
        flex-direction: column;
      }
      
      .chat-message-user {
        margin-left: auto;
        align-items: flex-end;
      }
      
      .chat-message-bot {
        margin-right: auto;
        align-items: flex-start;
      }
      
      .chat-message-content {
        display: inline-block;
        padding: 10px 14px;
        border-radius: var(--border-radius);
        font-size: 14px;
        line-height: 1.4;
      }
      
      .chat-message-user .chat-message-content {
        background: var(--user-message-color);
        color: white;
        border-bottom-right-radius: 4px;
      }
      
      .chat-message-bot .chat-message-content {
        background: var(--bot-message-color);
        color: var(--text-color);
        border-bottom-left-radius: 4px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
      }

      /* Markdown styles */
      .chat-message-content strong {
        font-weight: 600;
      }

      .chat-message-content em {
        font-style: italic;
      }

      .chat-message-content code {
        background: rgba(0, 0, 0, 0.08);
        padding: 2px 6px;
        border-radius: 4px;
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 0.9em;
      }

      .chat-message-user .chat-message-content code {
        background: rgba(255, 255, 255, 0.2);
      }

      .chat-message-content a {
        color: inherit;
        text-decoration: underline;
        font-weight: 500;
      }

      .chat-message-content a:hover {
        opacity: 0.8;
      }
      
      .chat-message-time {
        font-size: 11px;
        color: #6c757d;
        margin-top: 4px;
        padding: 0 4px;
      }
      
      .chat-message-footnotes {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px solid #e9ecef;
        font-size: 12px;
        color: #6c757d;
      }
      
      .chat-footnote-ref {
        color: var(--primary-color);
        cursor: pointer;
        text-decoration: none;
        font-weight: 600;
        margin: 0 1px;
        transition: color 0.2s;
      }
      
      .chat-footnote-ref:hover {
        color: #0056b3;
        text-decoration: underline;
      }
      
      .chat-footnote-item {
        padding: 4px 0;
        cursor: pointer;
        transition: color 0.2s;
        line-height: 1.4;
      }
      
      .chat-footnote-item:hover {
        color: var(--primary-color);
      }
      
      .chat-message-prompts {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
        padding: 0;
      }
      
      .chat-prompt-button {
        background: #f8f9fa;
        border: 1.5px solid #007bff;
        color: #007bff;
        padding: 8px 16px;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        font-family: inherit;
      }
      
      .chat-prompt-button:hover {
        background: #e3f2fd;
        border-color: #0056b3;
        color: #0056b3;
        transform: translateY(-1px);
        box-shadow: 0 2px 4px rgba(0, 123, 255, 0.2);
      }
      
      .chat-prompt-button:active {
        transform: scale(0.97);
      }
      
      .chat-widget-thinking {
        padding: 12px 16px;
        display: flex;
        gap: 4px;
        align-items: center;
        background: #f8f9fa;
        border-top: 1px solid #e9ecef;
      }
      
      .chat-widget-thinking-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #6c757d;
        animation: thinking-pulse 1.4s infinite ease-in-out;
      }
      
      .chat-widget-thinking-dot:nth-child(2) {
        animation-delay: 0.2s;
      }
      
      .chat-widget-thinking-dot:nth-child(3) {
        animation-delay: 0.4s;
      }
      
      @keyframes thinking-pulse {
        0%, 80%, 100% {
          opacity: 0.3;
          transform: scale(0.8);
        }
        40% {
          opacity: 1;
          transform: scale(1);
        }
      }
      
      .chat-widget-input-container {
        display: flex;
        gap: 8px;
        padding: 16px;
        border-top: 1px solid #e9ecef;
        background: white;
      }
      
      .chat-widget-input {
        flex: 1;
        border: 1px solid #ced4da;
        border-radius: 8px;
        padding: 10px 12px;
        font-size: 14px;
        font-family: inherit;
        resize: none;
        max-height: 100px;
        outline: none;
      }
      
      .chat-widget-input:focus {
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
        outline: none;
      }
      
      .chat-widget-input:disabled {
        background: #f8f9fa;
        color: #6c757d;
        cursor: not-allowed;
      }
      
      .chat-widget-send-btn {
        background: var(--primary-color);
        color: white;
        border: none;
        border-radius: 8px;
        padding: 10px 16px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.2s;
      }
      
      .chat-widget-send-btn:hover {
        background: #0056b3;
      }
      
      .chat-widget-send-btn:disabled {
        background: #6c757d;
        cursor: not-allowed;
      }
      
      /* State classes */
      .chat-widget-container.chat-widget-hidden {
        display: none;
      }
      
      .chat-widget-container.chat-widget-collapsed .chat-widget-panel {
        display: none;
      }
      
      .chat-widget-container.chat-widget-collapsed .chat-widget-icon {
        display: flex;
      }
      
      .chat-widget-container.chat-widget-expanded .chat-widget-panel {
        display: flex;
      }
      
      .chat-widget-container.chat-widget-expanded .chat-widget-icon {
        display: none;
      }
      
      .chat-widget-container.chat-widget-fullscreen {
        top: 20px !important;
        left: 20px !important;
        right: 20px !important;
        bottom: 20px !important;
        width: calc(100vw - 40px);
        height: calc(100vh - 40px);
      }
      
      .chat-widget-container.chat-widget-fullscreen .chat-widget-panel {
        width: 100%;
        height: 100%;
        border-radius: var(--border-radius);
        display: flex;
      }
      
      .chat-widget-container.chat-widget-fullscreen .chat-widget-icon {
        display: none;
      }
    `,this.shadowRoot.appendChild(e)}getInnerContainer(){var e;return((e=this.shadowRoot)==null?void 0:e.getElementById("chat-widget-container"))||null}showIcon(){this.icon&&(this.icon.style.display="flex")}hideIcon(){this.icon&&(this.icon.style.display="none")}showPanel(){this.panel&&(this.panel.style.display="flex")}hidePanel(){this.panel&&(this.panel.style.display="none")}updateState(e){const t=this.getInnerContainer();t&&(t.classList.remove("chat-widget-hidden","chat-widget-collapsed","chat-widget-expanded","chat-widget-fullscreen"),t.classList.add(`chat-widget-${e}`))}updatePosition(e){const t=this.getInnerContainer();t&&(t.classList.remove("chat-widget-bottom-right","chat-widget-bottom-left","chat-widget-top-right","chat-widget-top-left"),t.classList.add(`chat-widget-${e}`))}updateTitle(e){var n;const t=(n=this.panel)==null?void 0:n.querySelector(".chat-widget-title");t&&(t.textContent=e)}updateTheme(e){this.theme={...this.theme,...e};const t=this.getInnerContainer();t&&this.getThemeVariables().trim().split(`
`).forEach(h=>{const l=h.trim().match(/^(--[\w-]+):\s*(.+);$/);l&&t.style.setProperty(l[1],l[2])})}setThinking(e){var n;const t=(n=this.panel)==null?void 0:n.querySelector(".chat-widget-thinking");t&&(t.style.display=e?"flex":"none")}getIcon(){return this.icon}getPanel(){return this.panel}getElement(e){var t;return((t=this.shadowRoot)==null?void 0:t.querySelector(e))||null}renderMessages(e){const t=this.getElement(".chat-widget-messages");t&&(t.innerHTML="",e.forEach(n=>{const i=document.createElement("div");i.className=`chat-message chat-message-${n.sender}`;const h=document.createElement("div");h.className="chat-message-content";let l=this.renderMarkdown(n.content);n.footnotes&&n.footnotes.length>0&&(l=this.processFootnoteReferences(l,n.footnotes)),h.innerHTML=l,i.appendChild(h);const b=document.createElement("div");if(b.className="chat-message-time",b.textContent=this.formatTime(n.timestamp),i.appendChild(b),n.footnotes&&n.footnotes.length>0){const p=document.createElement("div");p.className="chat-message-footnotes",n.footnotes.forEach((u,f)=>{const m=document.createElement("div");m.className="chat-footnote-item",m.setAttribute("data-value",u.value),m.setAttribute("title",u.text),m.innerHTML=`<span class="chat-footnote-number">[${f+1}]</span> ${this.escapeHtml(u.text)}`,p.appendChild(m)}),i.appendChild(p)}if(n.followUpPrompts&&n.followUpPrompts.length>0){const p=document.createElement("div");p.className="chat-message-prompts",n.followUpPrompts.forEach(u=>{const f=document.createElement("button");f.className="chat-prompt-button",f.textContent=u.text,f.setAttribute("data-message",u.message),p.appendChild(f)}),i.appendChild(p)}t.appendChild(i)}),t.scrollTop=t.scrollHeight)}processFootnoteReferences(e,t){return e.replace(/\[(\d+)\]/g,(n,i)=>{const h=parseInt(i,10)-1;if(h>=0&&h<t.length){const l=t[h];return`<sup class="chat-footnote-ref" data-value="${this.escapeHtml(l.value)}" title="${this.escapeHtml(l.text)}">[${i}]</sup>`}return n})}formatTime(e){return new Date(e).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}setInputEnabled(e){const t=this.getElement(".chat-widget-input"),n=this.getElement(".chat-widget-send-btn");t&&(t.disabled=!e),n&&(n.disabled=!e)}escapeHtml(e){const t=document.createElement("div");return t.textContent=e,t.innerHTML}renderMarkdown(e){let t=this.escapeHtml(e);return t=t.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>"),t=t.replace(/__(.+?)__/g,"<strong>$1</strong>"),t=t.replace(new RegExp("(?<!\\w)\\*(.+?)\\*(?!\\w)","g"),"<em>$1</em>"),t=t.replace(new RegExp("(?<!\\w)_(.+?)_(?!\\w)","g"),"<em>$1</em>"),t=t.replace(/`(.+?)`/g,"<code>$1</code>"),t=t.replace(/\[(.+?)\]\((.+?)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'),t=t.replace(/\n/g,"<br>"),t}destroy(){var e;(e=this.container)==null||e.remove(),this.container=null,this.shadowRoot=null,this.icon=null,this.panel=null}}const w={title:"Chat Widget",position:"bottom-right",enablePersistence:!0},x="chat-widget-messages",E={LOAD_FAILED:"Failed to load messages from storage",PERSIST_FAILED:"Failed to persist messages to storage"};class y{constructor(){d(this,"config",{});d(this,"state","hidden");d(this,"messages",[]);d(this,"isThinking",!1);d(this,"renderer",new C)}init(e){this.config={...w,...e},this.state="collapsed",this.initializeRenderer(),this.bindEvents(),this.loadPersistedMessages()}initializeRenderer(){this.renderer.render({position:this.config.position||w.position,title:this.config.title||w.title,theme:this.config.theme}),this.renderer.updateState(this.state)}loadPersistedMessages(){this.config.enablePersistence&&(this.loadMessages(),this.renderMessages())}show(){this.state==="hidden"&&(this.state="collapsed",this.renderer.updateState(this.state))}hide(){this.state="hidden",this.renderer.updateState(this.state)}expand(){var e,t;this.state==="collapsed"&&(this.state="expanded",this.renderer.updateState(this.state),(t=(e=this.config).onExpand)==null||t.call(e))}collapse(){var e,t;this.state==="expanded"&&(this.state="collapsed",this.renderer.updateState(this.state),(t=(e=this.config).onCollapse)==null||t.call(e))}enterFullscreen(){var e,t;this.state!=="fullscreen"&&(this.state="fullscreen",this.renderer.updateState(this.state),(t=(e=this.config).onFullscreenChange)==null||t.call(e,!0))}exitFullscreen(){var e,t;this.state==="fullscreen"&&(this.state="expanded",this.renderer.updateState(this.state),(t=(e=this.config).onFullscreenChange)==null||t.call(e,!1))}toggleFullscreen(){this.state==="fullscreen"?this.exitFullscreen():this.enterFullscreen()}setThinking(e){this.isThinking=e,this.renderer.setThinking(e)}receiveMessage(e,t,n){const i=this.createMessage(e,"bot",t,n);this.addMessage(i),this.renderer.setInputEnabled(!0)}receiveMessages(e){e.forEach(t=>this.receiveMessage(t))}renderMessages(){this.renderer.renderMessages(this.messages)}setTitle(e){this.config.title=e,this.renderer.updateTitle(e)}setPosition(e){this.config.position=e,this.renderer.updatePosition(e)}setTheme(e){this.config.theme={...this.config.theme,...e},this.renderer.updateTheme(e)}clearConversation(){this.messages=[],this.persistMessages(),this.renderMessages()}getState(){return this.state}getThinking(){return this.isThinking}getMessages(){return[...this.messages]}generateId(){return`msg_${Date.now()}_${Math.random().toString(36).substr(2,9)}`}createMessage(e,t,n,i){return{id:this.generateId(),content:e,sender:t,timestamp:Date.now(),followUpPrompts:n,footnotes:i}}addMessage(e){this.messages.push(e),this.persistMessages(),this.renderMessages()}loadMessages(){try{const e=localStorage.getItem(x);e&&(this.messages=JSON.parse(e))}catch{this.handleError(E.LOAD_FAILED)}}persistMessages(){if(this.config.enablePersistence)try{localStorage.setItem(x,JSON.stringify(this.messages))}catch{this.handleError(E.PERSIST_FAILED)}}handleError(e){var t,n;(n=(t=this.config).onError)==null||n.call(t,new Error(e))}bindEvents(){this.bindIconEvents(),this.bindControlButtons(),this.bindInputEvents(),this.bindMessageInteractions()}bindIconEvents(){const e=this.renderer.getIcon();e&&(e.addEventListener("click",()=>this.expand()),e.addEventListener("keydown",t=>{(t.key==="Enter"||t.key===" ")&&(t.preventDefault(),this.expand())}))}bindControlButtons(){const e=this.renderer.getElement(".chat-widget-close-btn");e&&e.addEventListener("click",()=>{this.state==="fullscreen"?this.exitFullscreen():this.collapse()});const t=this.renderer.getElement(".chat-widget-fullscreen-btn");t&&t.addEventListener("click",()=>this.toggleFullscreen())}bindInputEvents(){const e=this.renderer.getElement(".chat-widget-send-btn"),t=this.renderer.getElement(".chat-widget-input");if(!e||!t)return;const n=()=>{const i=t.value.trim();i&&(this.handleUserMessage(i),t.value="")};e.addEventListener("click",n),t.addEventListener("keydown",i=>{i.key==="Enter"&&!i.shiftKey&&(i.preventDefault(),n())})}bindMessageInteractions(){const e=this.renderer.getElement(".chat-widget-messages");e&&e.addEventListener("click",t=>{const n=t.target;n.classList.contains("chat-prompt-button")?this.handleFollowUpPrompt(n):(n.classList.contains("chat-footnote-ref")||n.classList.contains("chat-footnote-item"))&&this.handleFootnoteClick(n)})}handleUserMessage(e){var n,i;const t=this.createMessage(e,"user");this.addMessage(t),this.renderer.setInputEnabled(!1),(i=(n=this.config).onUserMessage)==null||i.call(n,e)}handleFollowUpPrompt(e){const t=e.getAttribute("data-message");t&&this.handleUserMessage(t)}handleFootnoteClick(e){var n,i;const t=e.getAttribute("data-value");t&&((i=(n=this.config).onFootnoteClick)==null||i.call(n,t))}}const a=new y,v={init:o=>a.init(o),show:()=>a.show(),hide:()=>a.hide(),expand:()=>a.expand(),collapse:()=>a.collapse(),enterFullscreen:()=>a.enterFullscreen(),exitFullscreen:()=>a.exitFullscreen(),toggleFullscreen:()=>a.toggleFullscreen(),setThinking:o=>a.setThinking(o),receiveMessage:(o,e,t)=>a.receiveMessage(o,e,t),receiveMessages:o=>a.receiveMessages(o),setTitle:o=>a.setTitle(o),setPosition:o=>a.setPosition(o),setTheme:o=>a.setTheme(o),clearConversation:()=>a.clearConversation()};return typeof window<"u"&&(window.ChatWidget=v),v});
//# sourceMappingURL=chat-widget.umd.js.map
