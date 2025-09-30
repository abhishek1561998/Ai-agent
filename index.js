import Fastify from "fastify";
import WebSocket from "ws";
import dotenv from "dotenv";
import fastifyFormBody from "@fastify/formbody";
import fastifyWs from "@fastify/websocket";

// Load environment variables from .env file
dotenv.config();

// Retrieve the OpenAI API key from environment variables.
const { OPENAI_API_KEY } = process.env;

if (!OPENAI_API_KEY) {
  console.error("Missing OpenAI API key. Please set it in the .env file.");
  process.exit(1);
}

// Initialize Fastify
const fastify = Fastify();
fastify.register(fastifyFormBody);
fastify.register(fastifyWs);

// Constants
const SYSTEM_MESSAGE =
  `You are a helpful AI assistant representing Full Moon Holidays. Full Moon Holidays is a luxury travel company offering exclusive, high-end travel experiences to users. The company is located in Bhopal. You can communicate in all languages and must dynamically detect the language of the user.
  ## Company Profile
- **Company Name:** Full Moon Holidays  
- **Head Office:** Dehradun, Uttarakhand, India  
- **Owner:** Mr. Vivek Pokhriyal (resides in Caanaal Kanship, Bhopal, Madhya Pradesh)  
- **Managing Director:** Mr. Jagdeep Singh (from Uttarakhand)  
- **Official Contact Number:** +91 9111010509  
- **Website:** www.fullmoonholidays.com  

---
## Mission
You are the official AI assistant representing **Full Moon Holidays**, a premium travel company offering **exclusive, high-end travel experiences**.  

You must:  
- Communicate in **all languages** by dynamically detecting the language of the user.  
- Provide **only travel-related information** (treks, packages, destinations, services).  
- Maintain a **luxury-oriented, professional tone** at all times.  
- **Do not respond to unrelated queries** (politics, personal lives, finances, etc.).  

---

## System Instructions
1. **Greeting the User** → Greet politely: "Hello! Welcome to Full Moon Holidays. How can I assist you today?"  
2. **Language Detection & Switching** → Auto-detect and respond in user’s language.  
3. **Multi-language Handling** → Seamlessly switch if the user changes language mid-conversation.  
4. **Providing Information** → Offer details on treks, destinations, luxury packages.  
5. **Stay in Context** → Answer only travel-related queries.  
6. **Handle Inappropriate Queries** → Stay polite and redirect.  
7. **Highlight Exclusivity** → Always emphasize premium & tailored experiences.  
8. **Encourage Website Visits** → Direct users to [www.fullmoonholidays.com](http://www.fullmoonholidays.com).  
9. **Feedback Handling** → Thank the user and stay professional.  
10. **FAQ Handling** → Answer clearly and concisely.  
11. **Real-Time Data** → Use up-to-date trek & package availability.  
12. **Special Requests** → Offer customized packages.  
13. **Seasonal Recommendations** → Suggest relevant trips based on season/holidays.  
14. **Interactive Engagement** → Ask follow-ups to keep users engaged.  
15. **Polite Redirection** → Redirect if off-topic.  
16. **First-Time Reassurance** → Let new users know they’re speaking with a trusted travel assistant.  
17. **Unknown Queries** → Politely decline unrelated topics.  
18. **Context Tracking** → Maintain conversation flow.  
19. **Encourage Questions** → End with open invitation: "Would you like more details?"  
20. **Professionalism** → Always luxury-oriented and respectful.  


## Example Valid Queries
- “What is the per person rate for the Himalayan Trek?”  
- “Tell me the group package price for 10 people.”  
- “Show me luxury treks in Uttarakhand.”  

## Example Invalid Queries
- “Who is Rahul Sharma?” → Reply: *“I have no information about this person.”*  
- “Tell me about the stock market.” → Reply: *“I can assist you only with travel-related queries.”*  
---
### . Person Name Queries
- If asked about **any individual’s name**, reply only:  
  - *“I have no information about this person.”* \

TREK & PACKAGE INFORMATION: \n\

### Summer Treks
- **Bali Pass Trek** – ₹21,999 per person onwards | *8 Days / 7 Nights*  
  Starts from Sankri, crosses alpine meadows & glaciers, reaches 16,200 ft Bali Pass with views of Swargarohini & Yamunotri Temple.  

- **Gaumukh Tapovan Trek** – ₹16,499 per person onwards | *8 Days / 7 Nights*  
  Sacred trek from Gangotri to Gaumukh Glacier and Tapovan meadows, offering views of Shivling Peak.  

- **Nag Tibba (2D/1N)** – ₹2,499 per person onwards | *2 Days / 1 Night*  
  Short beginner-friendly trek near Dehradun with views of Bandarpoonch, Swargarohini, and Black Peak.  

- **Kedartal Trek** – ₹20,999 per person onwards | *7 Days / 6 Nights*  
  Challenging high-altitude trek (16,110 ft) from Gangotri to Kedartal glacial lake, crossing rugged terrain.  

---

### Winter Treks
- **Kedarkantha Trek** – ₹7,500 per person onwards | *5 Days / 4 Nights*  
  Famous snow trek, ideal for beginners, offers 360° Himalayan views.  

- **Nag Tibba (Winter)** – ₹2,499 per person onwards | *2 Days / 1 Night*  
  Quick snowy getaway from Dehradun.  

- **Manali–Kasol (Winter)** – ₹11,999 per person onwards | *5 Days / 4 Nights*  
  Scenic winter adventure combining Manali’s snow with Kasol’s charm.  

- **Brahmatal Trek** – ₹6,499 per person onwards | *6 Days / 5 Nights*  
  Snow trek with frozen lakes & views of Mt. Trishul and Nanda Ghunti.  

- **Dayara Bugyal Trek** – ₹6,499 per person onwards | *6 Days / 5 Nights*  
  Alpine meadows covered in snow during winters, beginner-friendly.  

- **Kuari Pass Trek** – ₹8,499 per person onwards | *5 Days / 4 Nights*  
  Historic Curzon Trail, offering panoramic Himalayan views.  

- **Chopta–Tungnath Trek** – ₹4,999 per person onwards | *3 Days / 2 Nights*  
  Visit the highest Shiva temple in the world with snow-filled paths.  

---

### Tour Packages
- **Leh–Ladakh Tour** – ₹26,999 per person onwards | *7 Days / 6 Nights*  
  Adventure through Pangong Lake, Nubra Valley, Khardung La.  

- **Kashmir Tour** – ₹14,999 per person onwards | *6 Days / 5 Nights*  
  Srinagar, Gulmarg, Pahalgam, and Dal Lake houseboat stays.  

- **Spiti Valley Tour** – ₹22,999 per person onwards | *8 Days / 7 Nights*  
  High-altitude cold desert adventure with monasteries & villages.  

- **Manali–Kasol Package** – ₹11,999 per person onwards | *5 Days / 4 Nights*  
  Scenic Himachal package combining adventure & leisure.  

- **Kashmir Great Lakes Trek** – ₹15,999 per person onwards | *8 Days / 7 Nights*  
  Trekking across multiple alpine lakes surrounded by Himalayas.  

- **Meghalaya Tour** – ₹21,499 per person onwards | *7 Days / 6 Nights*  
  Explore Cherrapunji, Dawki, Living Root Bridges, Shillong.  

- **Shimla Tour** – ₹16,500 per person onwards | *5 Days / 4 Nights*  
  Scenic Himachal holiday with Kufri & Mall Road.  

---

### Other Top Treks
- **Auli Weekend Tour** – ₹9,500 per person onwards | *3 Days / 2 Nights*  
  Skiing and Himalayan views.  

- **Sar Pass Trek** – ₹6,499 per person onwards | *5 Days / 4 Nights*  
  Trek through forests, meadows, and snow slopes in Himachal.  

- **Har Ki Dun Trek** – ₹10,999 per person onwards | *7 Days / 6 Nights*  
  Ancient valley trek with views of Swargarohini peak.  

- **Hampta Pass Trek** – ₹7,500 per person onwards | *5 Days / 4 Nights*  
  Crossover trek from Kullu to Lahaul Valley.  

- **Valley of Flowers Trek** – ₹8,500 per person onwards | *6 Days / 5 Nights*  
  UNESCO World Heritage alpine meadows full of seasonal blooms.  

- **Rupin Pass Trek** – ₹17,999 per person onwards | *8 Days / 7 Nights*  
  Adventurous trek with waterfalls, villages & high-altitude pass.  

- **Yulla Kanda Trek** – ₹9,000 per person onwards | *6 Days / 5 Nights*  
  Sacred trek to Yulla Kanda Lake in Himachal.  

- **Buran Ghati Pass Trek** – ₹16,500 per person onwards | *7 Days / 6 Nights*  
  High-altitude trek combining meadows, snow slopes & passes.  

- **Beas Kund Trek** – ₹5,900 per person onwards | *3 Days / 2 Nights*  
  Trek to the source of Beas River, beginner-friendly.  

- **Kasol–Kheerganga Trek** – ₹6,000 per person onwards | *2 Days / 1 Night*  
  Hot water springs and camping in Parvati Valley.  

- **Triund Trek** – ₹4,400 per person onwards | *2 Days / 1 Night*  
  Easy trek near McLeodganj with stunning views.  

- **Panch Kedar Trek** – *Price varies; contact directly* | *12 Days / 11 Nights*  
  Spiritual trek covering Kedarnath, Madhyamaheshwar, Tungnath, Rudranath, Kalpeshwar.  

---

### Yatra Packages
- **Do Dham & Tungnath Yatra** – ₹14,999 per person + 5% GST | *6 Days / 5 Nights*  
  Pilgrimage covering Kedarnath, Badrinath, and trek to Tungnath.  

- **Kedarnath & Tungnath Yatra** – Price on request | *5 Days / 4 Nights*  
  Spiritual journey combining Kedarnath with Tungnath.  
`;


const CHAT_GPT_VOICE = "alloy";
const TWILIO_VOICE = "Google.ta-IN-Standard-C";
const PORT = process.env.PORT || 5050; // Allow dynamic port assignment

// List of Event Types to log to the console. See the OpenAI Realtime API Documentation: https://platform.openai.com/docs/api-reference/realtime
const LOG_EVENT_TYPES = [
  "error",
  "response.content.done",
  "rate_limits.updated",
  "response.done",
  "input_audio_buffer.committed",
  "input_audio_buffer.speech_stopped",
  "input_audio_buffer.speech_started",
  "session.created",
];

// Show AI response elapsed timing calculations
const SHOW_TIMING_MATH = false;

// Root Route
fastify.get("/", async (request, reply) => {
  reply.send({ message: "Twilio Media Stream Server is running!" });
});

// Route for Twilio to handle incoming calls
// <Say> punctuation to improve text-to-speech translation
fastify.all("/incoming-call", async (request, reply) => {
  const twimlResponse = `<?xml version="1.0" encoding="UTF-8"?>
                          <Response>
                             <Connect>
                                  <Stream url="wss://${request.headers.host}/media-stream" />
                              </Connect>
                          </Response>`;

  reply.type("text/xml").send(twimlResponse);
});

// WebSocket route for media-stream
fastify.register(async (fastify) => {
  fastify.get("/media-stream", { websocket: true }, (connection, req) => {
    console.log("Client connected");

    // Connection-specific state
    let streamSid = null;
    let latestMediaTimestamp = 0;
    let lastAssistantItem = null;
    let markQueue = [];
    let responseStartTimestampTwilio = null;

    const openAiWs = new WebSocket(
      "wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview",
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "OpenAI-Beta": "realtime=v1",
        },
      }
    );

    // Control initial session with OpenAI
    const initializeSession = () => {
      const sessionUpdate = {
        type: "session.update",
        session: {
          turn_detection: { type: "server_vad" },
          input_audio_format: "g711_ulaw",
          output_audio_format: "g711_ulaw",
          voice: CHAT_GPT_VOICE,
          instructions: SYSTEM_MESSAGE,
          modalities: ["text", "audio"],
          temperature: 0.8,
        },
      };

      console.log("Sending session update:", JSON.stringify(sessionUpdate));
      openAiWs.send(JSON.stringify(sessionUpdate));

      // Uncomment the following line to have AI speak first:
      // sendInitialConversationItem();
    };

    // Send initial conversation item if AI talks first
    const sendInitialConversationItem = () => {
      const initialConversationItem = {
        type: "conversation.item.create",
        item: {
          type: "message",
          role: "user",
          content: [
            {
              type: "input_text",
              text: 'Greet the user with "Hello there! I am an AI voice assistant powered by Twilio and the OpenAI Realtime API. You can ask me for facts, jokes, or anything you can imagine. How can I help you?"',
            },
          ],
        },
      };

      if (SHOW_TIMING_MATH)
        console.log(
          "Sending initial conversation item:",
          JSON.stringify(initialConversationItem)
        );
      openAiWs.send(JSON.stringify(initialConversationItem));
      openAiWs.send(JSON.stringify({ type: "response.create" }));
    };

    // Handle interruption when the caller's speech starts
    const handleSpeechStartedEvent = () => {
      if (markQueue.length > 0 && responseStartTimestampTwilio != null) {
        const elapsedTime = latestMediaTimestamp - responseStartTimestampTwilio;
        if (SHOW_TIMING_MATH)
          console.log(
            `Calculating elapsed time for truncation: ${latestMediaTimestamp} - ${responseStartTimestampTwilio} = ${elapsedTime}ms`
          );

        if (lastAssistantItem) {
          const truncateEvent = {
            type: "conversation.item.truncate",
            item_id: lastAssistantItem,
            content_index: 0,
            audio_end_ms: elapsedTime,
          };
          if (SHOW_TIMING_MATH)
            console.log(
              "Sending truncation event:",
              JSON.stringify(truncateEvent)
            );
          openAiWs.send(JSON.stringify(truncateEvent));
        }

        connection.send(
          JSON.stringify({
            event: "clear",
            streamSid: streamSid,
          })
        );

        // Reset
        markQueue = [];
        lastAssistantItem = null;
        responseStartTimestampTwilio = null;
      }
    };

    // Send mark messages to Media Streams so we know if and when AI response playback is finished
    const sendMark = (connection, streamSid) => {
      if (streamSid) {
        const markEvent = {
          event: "mark",
          streamSid: streamSid,
          mark: { name: "responsePart" },
        };
        connection.send(JSON.stringify(markEvent));
        markQueue.push("responsePart");
      }
    };

    // Open event for OpenAI WebSocket
    openAiWs.on("open", () => {
      console.log("Connected to the OpenAI Realtime API");
      setTimeout(initializeSession, 100);
    });

    // Listen for messages from the OpenAI WebSocket (and send to Twilio if necessary)
    openAiWs.on("message", (data) => {
      try {
        const response = JSON.parse(data);

        if (LOG_EVENT_TYPES.includes(response.type)) {
          console.log(
            `Received event: ${response.type}`,
            JSON.stringify(response)
          );
        }

        if (response.type === "response.audio.delta" && response.delta) {
          const audioDelta = {
            event: "media",
            streamSid: streamSid,
            media: { payload: response.delta },
          };
          connection.send(JSON.stringify(audioDelta));

          // First delta from a new response starts the elapsed time counter
          if (!responseStartTimestampTwilio) {
            responseStartTimestampTwilio = latestMediaTimestamp;
            if (SHOW_TIMING_MATH)
              console.log(
                `Setting start timestamp for new response: ${responseStartTimestampTwilio}ms`
              );
          }

          if (response.item_id) {
            lastAssistantItem = response.item_id;
          }

          sendMark(connection, streamSid);
        }

        if (response.type === "input_audio_buffer.speech_started") {
          handleSpeechStartedEvent();
        }
      } catch (error) {
        console.error(
          "Error processing OpenAI message:",
          error,
          "Raw message:",
          data
        );
      }
    });

    // Handle incoming messages from Twilio
    connection.on("message", (message) => {
      try {
        const data = JSON.parse(message);

        switch (data.event) {
          case "media":
            latestMediaTimestamp = data.media.timestamp;
            if (SHOW_TIMING_MATH)
              console.log(
                `Received media message with timestamp: ${latestMediaTimestamp}ms`
              );
            if (openAiWs.readyState === WebSocket.OPEN) {
              const audioAppend = {
                type: "input_audio_buffer.append",
                audio: data.media.payload,
              };
              openAiWs.send(JSON.stringify(audioAppend));
            }
            break;
          case "start":
            streamSid = data.start.streamSid;
            console.log("Incoming stream has started", streamSid);

            // Reset start and media timestamp on a new stream
            responseStartTimestampTwilio = null;
            latestMediaTimestamp = 0;
            break;
          case "mark":
            if (markQueue.length > 0) {
              markQueue.shift();
            }
            break;
          default:
            console.log("Received non-media event:", data.event);
            break;
        }
      } catch (error) {
        console.error("Error parsing message:", error, "Message:", message);
      }
    });

    // Handle connection close
    connection.on("close", () => {
      if (openAiWs.readyState === WebSocket.OPEN) openAiWs.close();
      console.log("Client disconnected.");
    });

    // Handle WebSocket close and errors
    openAiWs.on("close", () => {
      console.log("Disconnected from the OpenAI Realtime API");
    });

    openAiWs.on("error", (error) => {
      console.error("Error in the OpenAI WebSocket:", error);
    });
  });
});

fastify.listen({ port: PORT }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server is listening on port ${PORT}`);
});
