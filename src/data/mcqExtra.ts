import type { Difficulty, MCQCategory, MCQItem, TextItem } from "../types";

const SOURCE = "Ngân hàng Chuyên Anh Studio · biên soạn";

function extra(
  id: string,
  category: MCQCategory,
  question: string,
  options: string[],
  answer: number,
  explanation: string,
  topic: string,
  difficulty: Difficulty = "Nâng cao",
  passage?: string,
): MCQItem {
  return { id, category, question, options, answer, explanation, topic, difficulty, source: SOURCE, passage };
}

export const mcqExtra: MCQItem[] = [
  extra("vx-001", "Vocabulary", "After the initial setback, the team decided to _____ and start again with a completely different strategy.", ["go back to square one", "beat around the bush", "throw in the towel", "get off on the wrong foot"], 0, "Go back to square one = quay lại điểm xuất phát và bắt đầu lại. 'Start again with a different strategy' là manh mối trực tiếp.", "Idioms"),
  extra("vx-002", "Vocabulary", "The negotiations reached a _____ when neither side would compromise on the final clause.", ["breakthrough", "stalemate", "consensus", "concession"], 1, "Stalemate = thế bế tắc khi không bên nào tiến triển hoặc nhượng bộ. Breakthrough và consensus trái nghĩa với ngữ cảnh.", "Nuances of meaning"),
  extra("vx-003", "Vocabulary", "We need to _____ the problem before it escalates into a full-blown crisis.", ["come down with", "put up with", "get to grips with", "catch up with"], 2, "Get to grips with something = bắt đầu hiểu và xử lý một vấn đề khó. Các phrasal verbs còn lại không mang nghĩa giải quyết.", "Phrasal verbs"),
  extra("vx-004", "Vocabulary", "His account of the accident was so _____ that even the investigators became emotional.", ["poignant", "obsolete", "ambiguous", "lenient"], 0, "Poignant = gây xúc động sâu sắc, thường pha chút buồn. Đây là tính từ phù hợp với việc khiến điều tra viên xúc động.", "Adjectives", "Chuyên sâu"),
  extra("vx-005", "Vocabulary", "The new regulations will come into _____ at the beginning of the next financial year.", ["force", "power", "strength", "effect"], 0, "Collocation chính xác là come into force = chính thức có hiệu lực (văn bản pháp luật/quy định).", "Collocations"),
  extra("vx-006", "Vocabulary", "The manager refused to _____ responsibility for the data breach, despite mounting evidence.", ["shoulder", "shrug", "shrink", "shed"], 0, "Shoulder responsibility = gánh/chịu trách nhiệm. Shrug off responsibility mới là né tránh trách nhiệm.", "Collocations"),
  extra("vx-007", "Vocabulary", "The author’s reputation was severely _____ by allegations of plagiarism.", ["tarnished", "varnished", "furnished", "nourished"], 0, "Tarnish a reputation = làm lu mờ/tổn hại danh tiếng. Các lựa chọn khác chỉ gần giống về hình thức.", "Collocations", "Chuyên sâu"),
  extra("vx-008", "Vocabulary", "Rather than addressing the complaint directly, the spokesperson chose to _____ the issue.", ["skate over", "iron out", "spell out", "zero in on"], 0, "Skate over = né tránh hoặc xử lý hờii hợt một vấn đề. 'Rather than addressing directly' cho thấy sự né tránh.", "Phrasal verbs", "Chuyên sâu"),
  extra("vx-009", "Vocabulary", "The two researchers reached the same conclusion independently, which lends considerable _____ to their findings.", ["credence", "credit", "credential", "creed"], 0, "Lend credence to = làm cho điều gì đáng tin hơn. Credit là lòng tin/công lao; credential là bằng cấp/chứng nhận.", "Từ dễ nhầm", "Chuyên sâu"),
  extra("vx-010", "Vocabulary", "The company’s decision to expand was based on a _____ assessment of market conditions.", ["hard-boiled", "hard-headed", "hard-hearted", "hard-wearing"], 1, "Hard-headed = thực tế, tỉnh táo, không bị cảm xúc chi phối. Đây là tính từ phù hợp với assessment.", "Adjectives", "Chuyên sâu"),
  extra("vx-011", "Vocabulary", "Her comments were intended to _____ the fears of parents rather than provoke further alarm.", ["allay", "ally", "allege", "allow"], 0, "Allay fears = xoa dịu nỗi lo. Ally là liên minh, allege là cáo buộc, allow là cho phép.", "Collocations", "Chuyên sâu"),
  extra("vx-012", "Vocabulary", "Only a small minority of residents objected; the proposal was, _____, supported by the community.", ["by and large", "by and by", "on and off", "up and about"], 0, "By and large = nhìn chung, đại thể. Cụm này tóm tắt xu hướng chung sau khi nêu ngoại lệ nhỏ.", "Idioms"),
  extra("vx-013", "Vocabulary", "The article gives a _____ account of the events, avoiding both exaggeration and sensationalism.", ["level-headed", "self-centred", "narrow-minded", "tight-fisted"], 0, "Level-headed = bình tĩnh, lý trí và cân bằng. Một level-headed account tránh phóng đại và giật gân.", "Adjectives"),
  extra("vx-014", "Vocabulary", "The charity has promised to _____ every penny donated directly to the relief effort.", ["channel", "chapel", "charter", "chatter"], 0, "Channel money/resources into/to something = điều phối tiền/nguồn lực đến một mục đích. Đây là nghĩa bóng quen thuộc của channel.", "Verbs"),
];

const guidedPassage = `CITIES ON THE MOVE

Urban planners once assumed that the ideal city was one in which homes, workplaces and leisure facilities were strictly separated. Today, that model is increasingly seen (1) _____ outdated. The “15-minute city” proposes instead that residents should be able to meet most daily needs within a short walk or cycle ride. Supporters argue that this reduces not (2) _____ congestion but also social isolation. Critics, however, warn that the concept may be difficult to implement in cities (3) _____ public transport is already overstretched. There is also a risk (4) _____ improved neighbourhoods will become unaffordable to existing residents. The challenge, therefore, is to ensure that greener streets do not come (5) _____ the expense of social equity. If carefully designed, mixed-use districts could offer a practical alternative (6) _____ car-dependent sprawl.`;

const guided: [string, string[], number, string][] = [
  ["(1) Choose the best option for blank 1.", ["as", "like", "for", "with"], 0, "See something as + adjective = xem điều gì là …; 'seen as outdated' là bị động."],
  ["(2) Choose the best option for blank 2.", ["just", "only", "even", "merely"], 1, "Cặp song song cố định not only … but also … = không những … mà còn …."],
  ["(3) Choose the best option for blank 3.", ["which", "where", "whose", "that"], 1, "Where thay cho in which, chỉ nơi chốn: in cities where public transport is overstretched."],
  ["(4) Choose the best option for blank 4.", ["which", "why", "that", "what"], 2, "Mệnh đề danh từ nối sau a risk dùng that: there is a risk that + mệnh đề đầy đủ."],
  ["(5) Choose the best option for blank 5.", ["in", "on", "for", "at"], 3, "Collocation at the expense of = đánh đổi bằng, làm tổn hại đến điều gì."],
  ["(6) Choose the best option for blank 6.", ["for", "with", "to", "from"], 2, "Alternative to + danh từ = giải pháp thay thế cho điều gì; giới từ chuẩn là to."],
];
guided.forEach(([question, options, answer, explanation], index) => {
  mcqExtra.push(extra(`gc-${String(index + 1).padStart(3, "0")}`, "Guided Cloze", question, options, answer, explanation, "Guided Cloze", "Nâng cao", guidedPassage));
});

const errors: [string, string[], number, string][] = [
  ["Which underlined part is incorrect? 'Neither of the proposals (A) are (B) sufficiently detailed (C) to convince (D) the review panel.'", ["Neither of the proposals", "are", "sufficiently detailed", "to convince"], 1, "Neither of + danh từ số nhiều thường được xem là số ít trong văn phong trang trọng: Neither of the proposals is …."],
  ["Which underlined part is incorrect? 'No sooner (A) the meeting had started (B) than (C) the fire alarm went off (D).'", ["No sooner", "the meeting had started", "than", "went off"], 1, "No sooner đứng đầu câu cần đảo: No sooner had the meeting started than …."],
  ["Which underlined part is incorrect? 'The committee (A) recommended that the historic building (B) was restored (C) rather than demolished (D).'", ["The committee", "recommended that", "was restored", "rather than demolished"], 2, "Sau recommend that dùng subjunctive: the historic building be restored, không dùng was restored."],
  ["Which underlined part is incorrect? 'Despite (A) of the severe weather (B), the rescue operation continued (C) without interruption (D).'", ["Despite", "of the severe weather", "continued", "without interruption"], 1, "Despite trực tiếp theo sau bởi cụm danh từ, không có of. Có thể viết In spite of the severe weather."],
  ["Which underlined part is incorrect? 'The report comprises of (A) three sections, each (B) dealing with (C) a separate aspect (D) of the study.'", ["comprises of", "each", "dealing with", "a separate aspect"], 0, "Comprise đã mang nghĩa bao gồm và không đi với of: The report comprises three sections. Hoặc đổi thành consists of."],
  ["Which underlined part is incorrect? 'Had I known (A) about the cancellation, I would not bother (B) travelling (C) to the venue (D).'", ["Had I known", "would not bother", "travelling", "to the venue"], 1, "Điều kiện loại 3 cần would not have bothered. Có thể giữ travelling sau bother trong cách nói không trang trọng."],
  ["Which underlined part is incorrect? 'The professor insisted (A) on us submitting (B) the bibliography before (C) we begun (D) the research.'", ["insisted", "on us submitting", "before", "begun"], 3, "Sau quá khứ đơn cần began; begun là quá khứ phân từ và phải có trợ động từ."],
  ["Which underlined part is incorrect? 'Little (A) the investors realised (B) how vulnerable (C) the company was (D) to currency fluctuations.'", ["Little", "the investors realised", "how vulnerable", "the company was"], 1, "Little đứng đầu câu gây đảo ngữ: Little did the investors realise …."],
];
errors.forEach(([question, options, answer, explanation], index) => {
  mcqExtra.push(extra(`er-${String(index + 1).padStart(3, "0")}`, "Error Identification", question, options, answer, explanation, "Sửa lỗi sai"));
});

const readingPassage = `THE QUIET WORK OF URBAN TREES

For decades, city trees were treated largely as decoration: pleasant, certainly, but expendable when budgets tightened. That view is changing as researchers quantify the services trees provide. Their canopy intercepts rainfall, shades asphalt and cools surrounding air through evapotranspiration. Yet the benefits are unevenly distributed. Affluent districts often enjoy mature tree cover planted generations ago, while poorer neighbourhoods contend with hotter streets and fewer green spaces.

Simply planting large numbers of saplings is not a guaranteed remedy. Young trees require years of watering and protection, and many die when responsibility for their care is unclear. A city's planting target may therefore look impressive while its actual canopy barely changes. Some municipalities now publish survival rates alongside planting figures, a small but important shift towards accountability.

Species selection matters too. A monoculture may be efficient to maintain in the short term, but a single pest can devastate it. Diversifying species increases resilience, although it demands more specialised knowledge from maintenance crews. The most successful programmes combine careful planning with community stewardship. Residents who help choose and tend local trees are more likely to notice damage and report it. Urban forestry, in other words, is less a one-off construction project than a long-term relationship between a city and its inhabitants.`;

const reading: [string, string[], number, string][] = [
  ["What was the traditional attitude towards city trees, according to the passage?", ["They were valued mainly for economic output.", "They were considered attractive but non-essential.", "They were protected regardless of budget pressures.", "They were planted chiefly in wealthy areas."], 1, "Đoạn 1 nói cây từng bị xem 'largely as decoration' và 'expendable when budgets tightened': đẹp nhưng không thiết yếu."],
  ["Why does the writer mention affluent districts?", ["To explain why planting targets are often missed.", "To show that maintenance costs vary by species.", "To illustrate inequalities in access to tree cover.", "To argue that mature trees should be replaced."], 2, "Cây trưởng thành tập trung ở khu giàu trong khi khu nghèo nóng hơn và ít không gian xanh: minh họa sự phân bố lợi ích không đồng đều."],
  ["What problem with planting targets is highlighted?", ["They encourage cities to plant only expensive species.", "They ignore residents' preferences entirely.", "They can conceal poor long-term survival rates.", "They usually exceed available water supplies."], 2, "Đoạn 2: mục tiêu trồng cây có thể ấn tượng nhưng tán cây gần như không đổi vì cây con chết; survival rates mới phản ánh hiệu quả."],
  ["What does 'it' in 'can devastate it' refer to?", ["A maintenance crew", "A monoculture", "Specialised knowledge", "Short-term efficiency"], 1, "Danh từ gần và hợp nghĩa nhất là a monoculture: một loại sâu bệnh có thể tàn phá quần thể chỉ gồm một loài."],
  ["According to the passage, species diversification is _____.", ["easy to maintain but biologically fragile", "cheaper than monoculture in every case", "more resilient but more demanding in expertise", "unnecessary where residents provide stewardship"], 2, "Đoạn 3 nêu đánh đổi rõ ràng: diversifying species increases resilience, although it demands more specialised knowledge."],
  ["Which statement best summarises the writer's main point?", ["Urban trees are valuable only when planted in poorer districts.", "Successful urban forestry requires sustained care, planning and public involvement.", "Planting survival matters less than choosing resilient species.", "Cities should prioritise community projects over professional maintenance."], 1, "Toàn bài phát triển từ lợi ích đến chăm sóc dài hạn, đa dạng loài và cộng đồng; lựa chọn này bao quát cả ba ý."],
];
reading.forEach(([question, options, answer, explanation], index) => {
  mcqExtra.push(extra(`rd-${String(index + 1).padStart(3, "0")}`, "Reading", question, options, answer, explanation, "Reading Comprehension", index > 3 ? "Chuyên sâu" : "Nâng cao", readingPassage));
});

export const openClozeItems: TextItem[] = [
  { id: "oc-001", prompt: "_____ it not been for the volunteers, the evacuation would have taken much longer.", answers: ["Had"], explanation: "Lược if trong điều kiện loại 3: Had it not been for = nếu không nhờ có.", translation: "Nếu không nhờ các tình nguyện viên, việc sơ tán đã kéo dài hơn nhiều.", category: "Open Cloze", topic: "Câu điều kiện", difficulty: "Nâng cao" },
  { id: "oc-002", prompt: "The more carefully the evidence is examined, _____ convincing the initial theory appears.", answers: ["the less"], explanation: "So sánh kép The more …, the less …: càng xem xét kỹ thì lý thuyết ban đầu càng kém thuyết phục.", translation: "Bằng chứng càng được xem xét kỹ, lý thuyết ban đầu càng tỏ ra kém thuyết phục.", category: "Open Cloze", topic: "So sánh kép", difficulty: "Nâng cao" },
  { id: "oc-003", prompt: "She declined the offer, not because she lacked ambition but because she valued her independence _____ all else.", answers: ["above"], explanation: "Above all else = hơn tất cả/hơn bất cứ điều gì khác.", translation: "Cô ấy từ chối lờii đề nghị không phải vì thiếu tham vọng mà vì coi trọng sự độc lập hơn tất cả.", category: "Open Cloze", topic: "Cụm giới từ", difficulty: "Chuyên sâu" },
  { id: "oc-004", prompt: "The new evidence calls _____ question the reliability of the original witness statement.", answers: ["into"], explanation: "Call into question = đặt nghi vấn về, làm cho điều gì trở nên đáng nghi.", translation: "Bằng chứng mới đặt nghi vấn về độ tin cậy của lờii khai nhân chứng ban đầu.", category: "Open Cloze", topic: "Idiom", difficulty: "Nâng cao" },
  { id: "oc-005", prompt: "Not once during the hearing _____ the defendant show any sign of remorse.", answers: ["did"], explanation: "Not once đứng đầu câu gây đảo ngữ quá khứ: Not once did + S + V nguyên mẫu.", translation: "Không một lần trong phiên điều trần bị cáo tỏ ra ăn năn.", category: "Open Cloze", topic: "Đảo ngữ", difficulty: "Nâng cao" },
  { id: "oc-006", prompt: "The plan is feasible in theory, but whether it will work in practice remains to _____ seen.", answers: ["be"], explanation: "Remain to be seen = còn phải chờ xem, chưa thể khẳng định.", translation: "Kế hoạch khả thi về lý thuyết nhưng liệu có hiệu quả thực tế hay không vẫn còn phải chờ xem.", category: "Open Cloze", topic: "Cấu trúc cố định", difficulty: "Nâng cao" },
  { id: "oc-007", prompt: "He spoke as _____ he had witnessed the incident himself, although he had only read about it.", answers: ["if", "though"], explanation: "As if/as though + quá khứ hoàn thành diễn tả điều tưởng như đã xảy ra nhưng thực tế không phải vậy.", translation: "Anh ấy nói như thể đã tận mắt chứng kiến vụ việc, dù chỉ đọc về nó.", category: "Open Cloze", topic: "Quá khứ giả định", difficulty: "Nâng cao" },
  { id: "oc-008", prompt: "The initiative has attracted widespread support, not _____ from environmental groups.", answers: ["least"], explanation: "Not least = đặc biệt là/không kém phần quan trọng là, dùng để nêu một ví dụ nổi bật.", translation: "Sáng kiến nhận được sự ủng hộ rộng rãi, đặc biệt từ các nhóm môi trường.", category: "Open Cloze", topic: "Cụm cố định", difficulty: "Chuyên sâu" },
  { id: "oc-009", prompt: "Only by publishing the raw data _____ the researchers silence their critics.", answers: ["could"], explanation: "Only by đứng đầu câu đòi hỏi đảo trợ động từ; could chỉ khả năng làm im lặng các nhà phê bình.", translation: "Chỉ bằng cách công bố dữ liệu thô, các nhà nghiên cứu mới có thể làm những ngườii phê bình im lặng.", category: "Open Cloze", topic: "Đảo ngữ", difficulty: "Chuyên sâu" },
  { id: "oc-010", prompt: "The policy has had little or no effect _____ the rate of youth unemployment.", answers: ["on"], explanation: "Have an effect on = có tác động đến. Giới từ bắt buộc là on.", translation: "Chính sách gần như không có tác động đến tỷ lệ thất nghiệp ở giới trẻ.", category: "Open Cloze", topic: "Collocation", difficulty: "Nền tảng" },
];
