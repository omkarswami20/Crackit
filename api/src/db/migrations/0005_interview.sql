-- Interview-ready answer for concept and flashcard questions, stored as one JSON document:
-- { say, hinglish, basics[], followUps[{q,a}], avoid[] }. NULL means "not written yet".
ALTER TABLE questions ADD COLUMN interview TEXT;
