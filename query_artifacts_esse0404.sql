
-- Query per vedere gli artifact di esse0404

-- Prima trova l'ID del membro
SELECT id, name FROM guild_members WHERE name = 'esse0404';

-- Poi usa quell'ID per vedere i suoi progressi
-- (sostituisci MEMBER_ID_HERE con l'ID trovato sopra)
-- SELECT artifacts, updated_at FROM progress WHERE member_id = 'MEMBER_ID_HERE' ORDER BY updated_at DESC LIMIT 1;

