export const translations = {
    en: {
        nav: {
            work: "Work",
            capabilities: "Capabilities",
            process: "How I Work",
            contact: "Contact",
            cv: "CV.pdf",
            cta: "Start a project",
            menu: "Menu",
            openMenu: "Open menu",
            closeMenu: "Close menu",
            language: "Language",
            primary: "Primary",
            beats: ["Intro", "Morphix", "Blur", "Systems", "Freelance", "Capabilities", "Contact"],
        },

        hero: {
            badge: "Available for freelance & full-time",
            title: "AI systems & native software built for production.",
            description:
                "Pham Van Sy (neuro) — AI Engineer at AIDT, HUTECH. Shipping Vietnamese NLP, event-driven backends, and offline Rust tools.",
            primaryCta: "Start a project",
            secondaryCta: "See shipped work",
            cvCta: "Download CV",
            scrollHint: "Scroll to explore",
            metrics: [
                { value: "120+ downloads", label: "Morphix Rust · < 15 ms · 28 MB" },
                { value: "24 ms", label: "PhoBERT ONNX · 1.48× faster" },
                { value: "5 services", label: "Kafka · CQRS · Outbox/Saga" },
            ],
            architecture: {
                eyebrow: "Live Architecture · Blur",
                steps: [
                    { title: "New comment", detail: "POST /comments · Spring Boot", tag: "API", highlight: false },
                    { title: "Event queued", detail: "Kafka · comment.created", tag: "Async", highlight: false },
                    { title: "Toxicity check", detail: "PhoBERT · ONNX Runtime", tag: "24 ms", highlight: true },
                    { title: "Feed updated", detail: "CQRS projection · Redis cache", tag: "Sync", highlight: false },
                ],
            },
            stackLabel: "Core Production Stack",
            profile: {
                name: "Pham Van Sy",
                role: "AI & Systems",
                photoAlt: "Pham Van Sy at HUTECH",
                credentials: [
                    { label: "Current Role", value: "AI Engineer · AIDT, HUTECH" },
                    { label: "Education", value: "B.S. Software Engineering · HUTECH (Outstanding Student 24–25)" },
                    { label: "Previous", value: "Backend Intern · Amethyst Medical" },
                    { label: "Base & Languages", value: "Ho Chi Minh City · EN & VI" },
                ],
                github: "GitHub",
                linkedin: "LinkedIn",
                morphix: "Morphix",
            },
        },

        work: {
            eyebrow: "Shipped Work",
            title: "Measured in production.",
            subtitle: "Open-source tools, microservices, and low-level native software.",
            visitSite: "Visit site",
            source: "Source",
            systems: {
                eyebrow: "Additional Systems",
                title: "Backend & Native DSP",
                description: "Concurrency-safe Java APIs and low-latency C++ / PulseAudio audio.",
            },
            morphix: {
                badges: ["Live · v0.1.7", "Rust · Windows & Linux", "GPL-3.0"],
                title: "Morphix — offline right-click file utility",
                description:
                    "Native Rust replacement for heavy converters. Works directly inside Windows & Linux file managers.",
                highlights: [
                    "30+ formats via FFmpeg & PDFium",
                    "Non-destructive · ~28 MB RAM · ~24.1 MB installer",
                ],
                stats: [
                    { value: "120+", label: "downloads" },
                    { value: "< 15 ms", label: "start" },
                    { value: "30+", label: "formats" },
                ],
                simulator: {
                    windowTitle: "Right-click simulation (Click to try)",
                    selectLabel: "Sample files:",
                    selectHint: "Click to switch file",
                    rightClickBadge: "Right-click",
                    menuTitle: "Morphix Menu",
                    menuHint: "Click an action to run:",
                    doneTitle: "Morphix finished instantly",
                    savedPrefix: "Created ",
                    savedSuffix: ", placed beside the original file.",
                    files: [
                        {
                            key: "image",
                            tabLabel: "Anh.png",
                            ico: "PNG",
                            base: "hinh-anh-banner",
                            name: "hinh-anh-banner.png",
                            meta: "14.8 MB · 3840 x 2160 · PNG",
                            dotColor: "#0f766e",
                            actions: [
                                { label: "Convert to WebP (87% smaller)", ext: ".webp", size: "1.9 MB", saving: "87% smaller", ms: "18ms" },
                                { label: "Convert to high-quality AVIF", ext: ".avif", size: "1.4 MB", saving: "90% smaller", ms: "32ms" },
                                { label: "Resize 50% (1920x1080)", ext: "-resized.png", size: "3.2 MB", saving: "78% smaller", ms: "14ms" },
                            ],
                        },
                        {
                            key: "video",
                            tabLabel: "Video.mov",
                            ico: "MOV",
                            base: "podcast-quay-man-hinh",
                            name: "podcast-quay-man-hinh.mov",
                            meta: "248.5 MB · 1080p 60fps · ProRes",
                            dotColor: "#0284c7",
                            actions: [
                                { label: "Extract MP3 audio (320kbps)", ext: ".mp3", size: "16.4 MB", saving: "93% smaller", ms: "142ms" },
                                { label: "Convert to MP4 (lightweight H.264)", ext: ".mp4", size: "38.2 MB", saving: "85% smaller", ms: "1.1s" },
                                { label: "Create short GIF (10s)", ext: ".gif", size: "8.1 MB", saving: "web-ready", ms: "380ms" },
                            ],
                        },
                        {
                            key: "doc",
                            tabLabel: "BaoCao.docx",
                            ico: "DOC",
                            base: "hop-dong-bao-cao",
                            name: "hop-dong-bao-cao.docx",
                            meta: "5.4 MB · 28 pages · Microsoft Word",
                            dotColor: "#d97706",
                            actions: [
                                { label: "Convert to Markdown (.md)", ext: ".md", size: "42 KB", saving: "ultra-light", ms: "11ms" },
                                { label: "Extract plain text (.txt)", ext: ".txt", size: "31 KB", saving: "plain text", ms: "9ms" },
                                { label: "Compress into 7Z archive", ext: ".7z", size: "1.1 MB", saving: "encrypted", ms: "29ms" },
                            ],
                        },
                    ],
                },
            },
            blur: {
                windowTitle: "blur · moderation-pipeline",
                latencyBadge: "ONNX · 24 ms",
                badges: ["Case Study · 2025", "PhoBERT · ONNX · Kafka · Spring Boot"],
                title: "Blur — real-time comment moderation",
                description:
                    "Fine-tuned PhoBERT in ONNX wired into a 5-service event-driven feed.",
                highlights: [
                    "Spring Boot → Kafka → FastAPI ONNX → CQRS",
                    "Outbox, Saga, Redis cache, Keycloak & WebRTC",
                ],
                stats: [
                    { value: "24 ms", label: "inference" },
                    { value: "1.48×", label: "ONNX" },
                    { value: "5", label: "microservices" },
                ],
                pauseVideo: "Pause video",
                playVideo: "Play video",
                durationLabel: "3:24",
            },
            ecommerce: {
                windowTitle: "ecommerce-api",
                statusBadge: "Redis Lock",
                badges: ["Spring Boot", "MySQL", "JWT"],
                title: "Neuro Ecommerce API",
                description:
                    "Spring Boot REST API with Redis flash-sale locks & VNPay.",
            },
            coral: {
                windowTitle: "Coral DSP",
                statusBadge: "~35–42 ms",
                badges: ["C++", "JUCE", "PipeWire · PulseAudio", "AGPL-3"],
                title: "Coral — Linux system-wide audio enhancer",
                description:
                    "Virtual sink with EQ, bass and surround, float32 pipeline, one-line install, tested on 5 distros.",
            },
            client: {
                eyebrow: "Client Work",
                title: "Freelance, end to end",
                description: "Websites I design and build alone for real businesses, from first mockup to production.",
                greentech: {
                    windowTitle: "gtsol.vn",
                    statusBadge: "Live",
                    badges: ["Freelance", "Solo build", "Next.js · Tailwind"],
                    title: "GreenTech Solution — solar company website",
                    description:
                        "Designed and built the whole bilingual website for a Vietnamese solar engineering company, as the only developer.",
                    routes: [
                        { label: "/", badge: "Home" },
                        { label: "/products", badge: "Products" },
                        { label: "/services", badge: "EPC · O&M · TDD" },
                        { label: "/solutions", badge: "Solar · Grid · BESS" },
                        { label: "/about  /contact", badge: "VI / EN" },
                    ],
                    role: "Role: freelance developer · whole site",
                },
            },
        },

        services: {
            eyebrow: "Capabilities",
            title: "What I ship.",
            items: [
                {
                    title: "Production AI & NLP",
                    description:
                        "Fine-tuned classifiers & LLM pipelines under tight latency.",
                    stack: ["PyTorch", "ONNX", "FastAPI"],
                },
                {
                    title: "Event-Driven Backends",
                    description:
                        "Resilient APIs with Kafka outbox/saga, Redis locks & SSO.",
                    stack: ["Spring Boot", "Kafka", "Redis"],
                },
                {
                    title: "Products & Native Tools",
                    description:
                        "Next.js MVPs and fast Rust utilities with Docker CI/CD.",
                    stack: ["Next.js", "Rust", "Docker"],
                },
            ],
        },

        process: {
            eyebrow: "How I Work",
            title: "Fast, verifiable delivery.",
            steps: [
                {
                    tag: "Scope",
                    title: "Spec first",
                    description: "Clear milestones and architecture before coding.",
                },
                {
                    tag: "Cadence",
                    title: "Weekly demos",
                    description: "Runnable builds every week, no surprises.",
                },
                {
                    tag: "Quality",
                    title: "Benchmarked",
                    description: "Latency profiled and tested before shipping.",
                },
                {
                    tag: "Handover",
                    title: "Production ready",
                    description: "Docker, CI/CD, and clean docs for your team.",
                },
            ],
        },

        contact: {
            eyebrow: "Contact",
            title: "Let's build something solid.",
            description:
                "Hiring or scoping an AI/backend project? Drop a quick note — I reply within one business day.",
            emailLabel: "Direct Email",
            cvCta: "Download CV",
            form: {
                name: "Name",
                namePlaceholder: "Jane Cooper",
                email: "Email",
                emailPlaceholder: "jane@company.com",
                projectType: "What brings you here?",
                projectTypes: ["AI Feature", "Backend / API", "Full MVP", "Full-time Role", "Collaboration"],
                budgetAndTimeline: "Budget & Timeline",
                optionalLabel: "(optional)",
                budgets: ["< $1k", "$1k–3k", "$3k–8k", "$8k+"],
                timelines: ["ASAP", "1–3 months", "Flexible"],
                message: "Details",
                messagePlaceholder: "Tell me about the project, problem, or role...",
                submit: "Send message",
                sending: "Sending…",
                sent: "Thanks — your message is in. I'll get back to you within one business day.",
                errorLead: "Couldn't send your message. Try again, or email me at",
            },
        },

        footer: {
            backToTop: "Top",
        },
    },

    vi: {
        nav: {
            work: "Dự án",
            capabilities: "Năng lực",
            process: "Quy trình",
            contact: "Liên hệ",
            cv: "CV.pdf",
            cta: "Bắt đầu dự án",
            menu: "Menu",
            openMenu: "Mở menu",
            closeMenu: "Đóng menu",
            language: "Ngôn ngữ",
            primary: "Điều hướng chính",
            beats: ["Giới thiệu", "Morphix", "Blur", "Hệ thống", "Freelance", "Năng lực", "Liên hệ"],
        },

        hero: {
            badge: "Sẵn sàng cho freelance & full-time",
            title: "Hệ thống AI & phần mềm native xây để chạy thật.",
            description:
                "Phạm Văn Sỹ (neuro) — Kỹ sư AI tại AIDT, HUTECH. Chuyên NLP tiếng Việt, backend microservices và công cụ Rust offline.",
            primaryCta: "Bắt đầu dự án",
            secondaryCta: "Xem dự án",
            cvCta: "Tải CV",
            scrollHint: "Cuộn xuống để khám phá",
            metrics: [
                { value: "120+ lượt tải", label: "Morphix Rust · < 15 ms · 28 MB" },
                { value: "24 ms", label: "PhoBERT ONNX · nhanh hơn 1.48×" },
                { value: "5 services", label: "Kafka · CQRS · Outbox/Saga" },
            ],
            architecture: {
                eyebrow: "Kiến trúc thật · Blur",
                steps: [
                    { title: "Bình luận mới", detail: "POST /comments · Spring Boot", tag: "API", highlight: false },
                    { title: "Đưa vào hàng đợi", detail: "Kafka · comment.created", tag: "Async", highlight: false },
                    { title: "Kiểm tra độc hại", detail: "PhoBERT · ONNX Runtime", tag: "24 ms", highlight: true },
                    { title: "Cập nhật feed", detail: "CQRS projection · Redis cache", tag: "Sync", highlight: false },
                ],
            },
            stackLabel: "Công nghệ vận hành thật",
            profile: {
                name: "Phạm Văn Sỹ",
                role: "AI & Systems",
                photoAlt: "Phạm Văn Sỹ tại HUTECH",
                credentials: [
                    { label: "Hiện tại", value: "AI Engineer · Viện AIDT, HUTECH" },
                    { label: "Học vấn", value: "Đã tốt nghiệp KTPM · HUTECH (SV Tiêu biểu 24–25)" },
                    { label: "Trước đây", value: "Thực tập Backend · Amethyst Medical" },
                    { label: "Địa điểm & Ngôn ngữ", value: "TP. HCM · Tiếng Anh & Việt" },
                ],
                github: "GitHub",
                linkedin: "LinkedIn",
                morphix: "Morphix",
            },
        },

        work: {
            eyebrow: "Dự án đã ship",
            title: "Đo bằng sản phẩm chạy thật.",
            subtitle: "Mã nguồn mở, microservices và phần mềm native tối ưu.",
            visitSite: "Mở trang",
            source: "Mã nguồn",
            systems: {
                eyebrow: "Hệ thống bổ trợ",
                title: "Backend & DSP Native",
                description: "API Java chống race condition và xử lý âm thanh C++ / PulseAudio.",
            },
            morphix: {
                badges: ["Đang chạy · v0.1.7", "Rust · Windows & Linux", "GPL-3.0"],
                title: "Morphix — xử lý file offline từ chuột phải",
                description:
                    "Công cụ Rust gọn nhẹ tích hợp thẳng vào Explorer, Nautilus, Dolphin và Thunar.",
                highlights: [
                    "30+ định dạng qua FFmpeg & PDFium",
                    "Giữ nguyên file gốc · ~28 MB RAM · Bộ cài ~24.1 MB",
                ],
                stats: [
                    { value: "120+", label: "lượt tải" },
                    { value: "< 15 ms", label: "khởi động" },
                    { value: "30+", label: "định dạng" },
                ],
                simulator: {
                    windowTitle: "Mô phỏng chuột phải (Bấm để thử)",
                    selectLabel: "Chọn tập tin mẫu:",
                    selectHint: "Click để đổi file",
                    rightClickBadge: "Chuột phải",
                    menuTitle: "Menu Morphix",
                    menuHint: "Bấm tác vụ để chạy thử:",
                    doneTitle: "Morphix hoàn tất tức thì",
                    savedPrefix: "Đã tạo ",
                    savedSuffix: ", nằm cạnh file gốc.",
                    files: [
                        {
                            key: "image",
                            tabLabel: "Anh.png",
                            ico: "PNG",
                            base: "hinh-anh-banner",
                            name: "hinh-anh-banner.png",
                            meta: "14.8 MB · 3840 x 2160 · PNG",
                            dotColor: "#0f766e",
                            actions: [
                                { label: "Chuyển sang WebP (giảm 87% dung lượng)", ext: ".webp", size: "1.9 MB", saving: "giảm 87%", ms: "18ms" },
                                { label: "Chuyển sang AVIF chất lượng cao", ext: ".avif", size: "1.4 MB", saving: "giảm 90%", ms: "32ms" },
                                { label: "Đổi kích thước 50% (1920x1080)", ext: "-resized.png", size: "3.2 MB", saving: "giảm 78%", ms: "14ms" },
                            ],
                        },
                        {
                            key: "video",
                            tabLabel: "Video.mov",
                            ico: "MOV",
                            base: "podcast-quay-man-hinh",
                            name: "podcast-quay-man-hinh.mov",
                            meta: "248.5 MB · 1080p 60fps · ProRes",
                            dotColor: "#0284c7",
                            actions: [
                                { label: "Trích xuất âm thanh MP3 (320kbps)", ext: ".mp3", size: "16.4 MB", saving: "giảm 93%", ms: "142ms" },
                                { label: "Đổi sang video MP4 (H.264 nhẹ)", ext: ".mp4", size: "38.2 MB", saving: "giảm 85%", ms: "1.1s" },
                                { label: "Tạo ảnh động GIF ngắn (10s)", ext: ".gif", size: "8.1 MB", saving: "tối ưu web", ms: "380ms" },
                            ],
                        },
                        {
                            key: "doc",
                            tabLabel: "BaoCao.docx",
                            ico: "DOC",
                            base: "hop-dong-bao-cao",
                            name: "hop-dong-bao-cao.docx",
                            meta: "5.4 MB · 28 trang · Microsoft Word",
                            dotColor: "#d97706",
                            actions: [
                                { label: "Chuyển sang Markdown (.md)", ext: ".md", size: "42 KB", saving: "siêu nhẹ", ms: "11ms" },
                                { label: "Trích xuất toàn bộ văn bản (.txt)", ext: ".txt", size: "31 KB", saving: "thuần text", ms: "9ms" },
                                { label: "Nén nhanh vào kho lưu 7Z", ext: ".7z", size: "1.1 MB", saving: "mã hoá an toàn", ms: "29ms" },
                            ],
                        },
                    ],
                },
            },
            blur: {
                windowTitle: "blur · moderation-pipeline",
                latencyBadge: "ONNX · 24 ms",
                badges: ["Case Study · 2025", "PhoBERT · ONNX · Kafka · Spring Boot"],
                title: "Blur — kiểm duyệt bình luận thời gian thực",
                description:
                    "PhoBERT fine-tune chạy ONNX trong nền tảng 5 microservice hướng sự kiện.",
                highlights: [
                    "Spring Boot → Kafka → FastAPI ONNX → CQRS",
                    "Outbox, Saga, Redis cache, Keycloak & WebRTC",
                ],
                stats: [
                    { value: "24 ms", label: "suy luận" },
                    { value: "1.48×", label: "nhờ ONNX" },
                    { value: "5", label: "microservice" },
                ],
                pauseVideo: "Tạm dừng",
                playVideo: "Phát video",
                durationLabel: "3:24",
            },
            ecommerce: {
                windowTitle: "ecommerce-api",
                statusBadge: "Redis Lock",
                badges: ["Spring Boot", "MySQL", "JWT"],
                title: "Neuro Ecommerce API",
                description:
                    "API Spring Boot với khóa Redis flash-sale & thanh toán VNPay.",
            },
            coral: {
                windowTitle: "Coral DSP",
                statusBadge: "~35–42 ms",
                badges: ["C++", "JUCE", "PipeWire · PulseAudio", "AGPL-3"],
                title: "Coral — tăng cường âm thanh toàn hệ thống Linux",
                description:
                    "Sink ảo với EQ, bass và surround, xử lý float32, cài một dòng lệnh, đã test trên 5 distro.",
            },
            client: {
                eyebrow: "Dự án khách hàng",
                title: "Freelance, trọn gói",
                description: "Website tôi tự thiết kế và lập trình một mình cho doanh nghiệp thật, từ bản mẫu đầu tiên tới lúc chạy thật.",
                greentech: {
                    windowTitle: "gtsol.vn",
                    statusBadge: "Đang chạy",
                    badges: ["Freelance", "Làm một mình", "Next.js · Tailwind"],
                    title: "GreenTech Solution — website công ty điện mặt trời",
                    description:
                        "Thiết kế và lập trình toàn bộ website song ngữ cho công ty kỹ thuật điện mặt trời, là lập trình viên duy nhất.",
                    routes: [
                        { label: "/", badge: "Trang chủ" },
                        { label: "/products", badge: "Sản phẩm" },
                        { label: "/services", badge: "EPC · O&M · TDD" },
                        { label: "/solutions", badge: "Solar · Grid · BESS" },
                        { label: "/about  /contact", badge: "VI / EN" },
                    ],
                    role: "Vai trò: lập trình viên freelance · toàn bộ website",
                },
            },
        },

        services: {
            eyebrow: "Năng lực",
            title: "Giá trị cốt lõi.",
            items: [
                {
                    title: "AI & NLP thực chiến",
                    description:
                        "Fine-tune mô hình & LLM vận hành ở độ trễ thấp.",
                    stack: ["PyTorch", "ONNX", "FastAPI"],
                },
                {
                    title: "Backend hướng sự kiện",
                    description:
                        "API bền tải với Kafka outbox/saga, Redis lock & SSO.",
                    stack: ["Spring Boot", "Kafka", "Redis"],
                },
                {
                    title: "Sản phẩm & Công cụ Native",
                    description:
                        "MVP Next.js và app Rust đa nền tảng kèm Docker CI/CD.",
                    stack: ["Next.js", "Rust", "Docker"],
                },
            ],
        },

        process: {
            eyebrow: "Cách làm việc",
            title: "Nhanh, rõ ràng, kiểm chứng được.",
            steps: [
                {
                    tag: "Phạm vi",
                    title: "Chốt spec trước",
                    description: "Chốt phạm vi, kiến trúc và mốc thời gian trước khi code.",
                },
                {
                    tag: "Nhịp độ",
                    title: "Demo hằng tuần",
                    description: "Bản build chạy thật mỗi tuần, bám sát tiến độ.",
                },
                {
                    tag: "Chất lượng",
                    title: "Đo đạc kỹ",
                    description: "Đo độ trễ và kiểm thử tự động trước khi ship.",
                },
                {
                    tag: "Bàn giao",
                    title: "Sẵn sàng chạy thật",
                    description: "Docker, CI/CD và tài liệu để đội ngũ tiếp quản ngay.",
                },
            ],
        },

        contact: {
            eyebrow: "Liên hệ",
            title: "Cùng xây hệ thống bền bỉ.",
            description:
                "Đang tuyển kỹ sư hoặc dựng dự án AI/backend? Nhắn ngắn gọn — phản hồi trong 1 ngày.",
            emailLabel: "Email trực tiếp",
            cvCta: "Tải CV",
            form: {
                name: "Họ tên",
                namePlaceholder: "Nguyễn Văn A",
                email: "Email",
                emailPlaceholder: "ban@congty.com",
                projectType: "Bạn đang tìm kiếm điều gì?",
                projectTypes: ["Tính năng AI", "Backend / API", "MVP trọn gói", "Tuyển dụng / Full-time", "Hợp tác"],
                budgetAndTimeline: "Ngân sách & Thời gian",
                optionalLabel: "(không bắt buộc)",
                budgets: ["< $1k", "$1k–3k", "$3k–8k", "$8k+"],
                timelines: ["Càng sớm càng tốt", "1–3 tháng", "Linh hoạt"],
                message: "Chi tiết",
                messagePlaceholder: "Chia sẻ về dự án, bài toán hoặc vị trí bạn đang tuyển...",
                submit: "Gửi tin nhắn",
                sending: "Đang gửi…",
                sent: "Cảm ơn bạn — tôi đã nhận được thông tin và sẽ phản hồi trong một ngày làm việc.",
                errorLead: "Chưa gửi được tin nhắn. Thử lại, hoặc email cho tôi tại",
            },
        },

        footer: {
            backToTop: "Lên đầu trang",
        },
    },
} as const;

export type Language = "vi" | "en";

// Widen literal strings/booleans while preserving exact object keys and fixed tuple lengths.
type DeepWiden<T> = T extends string
    ? string
    : T extends boolean
      ? boolean
      : T extends readonly [infer Head, ...infer Tail]
        ? readonly [DeepWiden<Head>, ...DeepWiden<Tail>]
        : T extends readonly (infer Item)[]
          ? readonly DeepWiden<Item>[]
          : T extends object
            ? { readonly [K in keyof T]: DeepWiden<T[K]> }
            : T;

export type Translations = DeepWiden<typeof translations.en>;

// Enforce strict bidirectional key and tuple-length symmetry between EN and VI at compile time.
type AssertExact<A, B> = [DeepWiden<A>] extends [DeepWiden<B>]
    ? [DeepWiden<B>] extends [DeepWiden<A>]
        ? true
        : never
    : never;

const _symmetryEnVi: AssertExact<typeof translations.en, typeof translations.vi> = true;
void _symmetryEnVi;
