# Module 6 – Chat & Communication

> Source: Google Sheet `20 TCs TR` (ID `1dcSxEENye-giv81krh530RNRmXfgoz95nh-Xf9d5w4A`, last modified 2026-11-09).
> Rows are copied verbatim, including the sheet's own sub-headers. The sheet uses unquoted CSV, so commas inside a field are ambiguous and the rows are not split into columns.
> Status: approved by the user. Expected results are unchanged from the sheet.

```csv
TC ID,Feature,Scenario,Given,When,Then,Expected Result,Test Data,Priority
Module 6 – Chat & Communication
A. Chat Access & Conversations
TR-CHAT-001,Chat,Verify accessing trainer chat,Trainer is logged in,Opens Chat,System retrieves conversations,Chat page is displayed with available conversations,Approved trainer,High
TR-CHAT-002,Chat,Verify displaying conversation list,Trainer has multiple conversations,Opens Chat,System retrieves conversation records,Conversations are displayed with correct participants and latest messages,Multiple conversations,High
TR-CHAT-003,Chat,Verify opening an existing conversation,Trainer has an existing conversation,Selects a conversation,System retrieves its messages,Correct conversation and message history are displayed,Existing conversation,High
TR-CHAT-004,Chat,Verify displaying conversation empty state,Trainer has a conversation without messages,Opens the conversation,System retrieves messages,Appropriate empty conversation state is displayed,Empty conversation,Medium
TR-CHAT-005,Chat,Verify displaying the latest message,Trainer has an active conversation,Opens the conversation,System retrieves message history,Latest messages are displayed in the correct order,Existing messages,High
B. Sending & Receiving Messages
TR-CHAT-006,Send Message,Verify sending a valid text message,Trainer has an open conversation,Enters and sends a valid message,System processes the message,Message appears in the conversation,Valid text message,High
TR-CHAT-007,Send Message,Verify preventing empty messages,Trainer has an open conversation,Attempts to send an empty message,System validates the message,Empty message is not sent,Empty message,High
TR-CHAT-008,Send Message,Verify handling messages containing spaces only,Trainer has an open conversation,Enters spaces and sends,System validates message content,Message containing only spaces is not sent,Spaces only,Medium
TR-CHAT-009,Send Message,Verify sending messages containing Arabic and English text,Trainer has an open conversation,Sends Arabic and English messages,System processes message content,Both languages are displayed correctly,Arabic / English,Medium
TR-CHAT-010,Send Message,Verify preserving message formatting and special characters,Trainer has an open conversation,Sends supported punctuation and special characters,System processes the message,Supported characters are displayed without corruption,Mixed characters,Medium
TR-CHAT-011,Receive Message,Verify receiving student messages,Student sends a message to the trainer,Trainer opens the conversation,System retrieves new messages,Student message appears correctly,Student message,High
TR-CHAT-012,Receive Message,Verify conversation updates after receiving a new message,Trainer is viewing the conversation list,Student sends a new message,System updates conversation information,Latest message and conversation ordering are updated correctly,New incoming message,High
TR-CHAT-013,Chat Synchronization,Verify message synchronization between trainer and student,Trainer and student have an open conversation,Trainer sends a message,System synchronizes conversation data,Message appears in both accounts,Trainer and student sessions,High
TR-CHAT-014,Chat Synchronization,Verify preserving message order,Both users send multiple messages,Opens conversation history,System retrieves messages,Messages appear in the correct chronological order,Multiple messages,High
C. Closed Conversations
TR-CHAT-015,Closed Conversation,Verify displaying a closed conversation,Trainer has a closed conversation,Opens Chat,System retrieves conversation status,Closed conversation is displayed with its correct status,Closed conversation,High
TR-CHAT-016,Reopen Conversation,Verify reopening a closed conversation,Trainer has a closed conversation,Selects Reopen,System updates conversation status,Conversation becomes available again,Closed conversation,High
TR-CHAT-017,Reopen Conversation,Verify sending messages after reopening,Trainer reopened a closed conversation,Sends a new message,System processes the message,Message is sent successfully,Reopened conversation,High
TR-CHAT-018,Reopen Conversation,Verify reopening a conversation more than once,Trainer has an already reopened conversation,Selects Reopen again if available,System validates current conversation status,No duplicate or invalid conversation state is created,Reopened conversation,Medium
TR-CHAT-019,Reopen Conversation,Verify reopening an old closed conversation,Trainer has a conversation closed for an extended period,Selects Reopen,System processes the request,Trainer can reopen the conversation regardless of how long it has been closed,Old closed conversation,High
TR-CHAT-020,Chat,Verify handling unauthorized conversation access,Trainer attempts to access another trainer's conversation through a direct URL,Opens the URL,System validates conversation ownership,Unauthorized conversation is inaccessible,Different trainer ID,High
```
