import React, { useState, useEffect, useRef } from 'react';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

const manlyVoiceOptions = {
  volume: 1,
  rate: 0.9,
  pitch: 0.6
};

const mockResponsesEnglish = [
  "I dey here to help you with any intellectual questions you get.",
  "No wahala, just ask and I go give you sharp answer.",
  "That question get deep, make I reason am well.",
  "Knowledge na power, so I dey ready to share am.",
  "E good say you dey curious, keep am up!"
];

const mockResponsesPidgin = [
  "I dey gidigba for you, ask your question make I yan am.",
  "No worry, I go answer you sharp sharp.",
  "That matter serious, make I think am small.",
  "Knowledge na di key, I go share am with you.",
  "Good for you say you dey ask, no stop!"
];

function getRandomResponse(language) {
  if (language === 'pidgin') {
    return mockResponsesPidgin[Math.floor(Math.random() * mockResponsesPidgin.length)];
  } else {
    return mockResponsesEnglish[Math.floor(Math.random() * mockResponsesEnglish.length)];
  }
}

function detectLanguage(text) {
  // simple check for common Pidgin words, else English
  const pidginKeywords = ['dey', 'no', 'go', 'sharp', 'yan', 'make', 'wahala', 'gidigba'];
  const textLower = text.toLowerCase();
  let pidginCount = 0;
  pidginKeywords.forEach(word => {
    if (textLower.includes(word)) pidginCount++;
  });
  return pidginCount >= 2 ? 'pidgin' : 'english';
}

export default function App() {
  const [input, setInput] = useState('');
  const [chat, setChat] = useState([]);
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState('english');
  const [typing, setTyping] = useState(false);
  const synthRef = useRef(window.speechSynthesis);

  useEffect(() => {
    if (!recognition) return;

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = language === 'pidgin' ? 'en-NG' : 'en-US';

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      handleUserInput(transcript);
    };
  }, [language]);

  const speak = (text) => {
    if (!synthRef.current) return;
    if (synthRef.current.speaking) {
      synthRef.current.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(text);
    // Set manly voice params
    utterance.volume = manlyVoiceOptions.volume;
    utterance.rate = manlyVoiceOptions.rate;
    utterance.pitch = manlyVoiceOptions.pitch;
    // Choose a male English voice if available
    const voices = synthRef.current.getVoices();
    const maleVoice = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('male')) || voices[0];
    if (maleVoice) utterance.voice = maleVoice;
    synthRef.current.speak(utterance);
  };

  const handleUserInput = (text) => {
    if (!text) return;
    const detectedLang = detectLanguage(text);
    setLanguage(detectedLang);
    setChat(prev => [...prev, { from: 'user', text, language: detectedLang }]);
    setTyping(true);

    setTimeout(() => {
      const response = getRandomResponse(detectedLang);
      setChat(prev => [...prev, { from: 'ai', text: response, language: detectedLang }]);
      speak(response);
      setTyping(false);
    }, 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleUserInput(input);
    setInput('');
  };

  const startListening = () => {
    if (!recognition) return alert('Speech recognition not supported in this browser.');
    recognition.lang = language === 'pidgin' ? 'en-NG' : 'en-US';
    recognition.start();
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Darliton AI</h1>

      <div style={styles.chatWindow}>
        {chat.map((msg, idx) => (
          <div
            key={idx}
            style={msg.from === 'user' ? styles.userBubble : styles.aiBubble}
            lang={msg.language === 'pidgin' ? 'pcm' : 'en'}
          >
            {msg.text}
          </div>
        ))}
        {typing && <div style={styles.aiBubble}>Typing...</div>}
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          placeholder="Type your question here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={styles.input}
          required
          lang={language === 'pidgin' ? 'pcm' : 'en'}
        />
        <button type="submit" style={styles.button}>Ask</button>
      </form>

      <button onClick={startListening} style={listening ? styles.listeningBtn : styles.listenBtn}>
        {listening ? 'Listening...' : 'Speak'}
      </button>

      <div style={styles.langToggle}>
        Language detected: <strong>{language === 'pidgin' ? 'Pidgin English' : 'English'}</strong>
      </div>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#000',
    color: '#fff',
    maxWidth: 600,
    margin: 'auto',
    padding: 20,
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    textAlign: 'center',
    marginBottom: 20,
  },
  chatWindow: {
    flexGrow: 1,
    overflowY: 'auto',
    marginBottom: 10,
    border: '1px solid #222',
    borderRadius: 8,
    padding: 10,
    minHeight: 300,
    backgroundColor: '#111',
  },
  userBubble: {
    backgroundColor: '#1e90ff',
    color: '#fff',
    alignSelf: 'flex-end',
    padding: '8px 12px',
    borderRadius: '15px 15px 0 15px',
    marginBottom: 8,
    maxWidth: '80%',
    wordWrap: 'break-word',
  },
  aiBubble: {
    backgroundColor: '#444',
    color: '#eee',
    alignSelf: 'flex-start',
    padding: '8px 12px',
    borderRadius: '15px 15px 15px 0',
    marginBottom: 8,
    maxWidth: '80%',
    fontStyle: 'italic',
    wordWrap: 'break-word',
  },
  form: {
    display: 'flex',
    marginBottom: 10,
  },
  input: {
    flexGrow: 1,
    padding: 10,
    fontSize: 16,
    borderRadius: 5,
    border: 'none',
    outline: 'none',
  },
  button: {
    marginLeft: 10,
    padding: '10px 20px',
    fontSize: 16,
    backgroundColor: '#1e90ff',
    border: 'none',
    borderRadius: 5,
    color: '#fff',
    cursor: 'pointer',
  },
  listenBtn: {
    padding: '10px 20px',
    fontSize: 16,
    backgroundColor: '#28a745',
    border: 'none',
    borderRadius: 5,
    color: '#fff',
    cursor: 'pointer',
    alignSelf: 'center',
  },
  listeningBtn: {
    padding: '10px 20px',
    fontSize: 16,
    backgroundColor: '#dc3545',
    border: 'none',
    borderRadius: 5,
    color: '#fff',
    cursor: 'pointer',
    alignSelf: 'center',
  },
  langToggle: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 14,
    color: '#aaa',
  },
};