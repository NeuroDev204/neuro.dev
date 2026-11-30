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
        },

        hero: {
            badge: "Available for freelance projects & engineering roles",
            title: "AI systems & native software built for production.",
            description:
                "I'm Pham Van Sy (neuro) — AI Engineer at AIDT, HUTECH. I ship fine-tuned Vietnamese NLP, event-driven microservices, and 100% offline Rust desktop tools from spec to deployment.",
            primaryCta: "Start a project",
            secondaryCta: "See shipped work",
            cvCta: "Download CV",
            metrics: [
                { value: "< 15 ms", label: "Morphix Rust cold start · ~28 MB RAM · 0 byte cloud" },
                { value: "24 ms", label: "PhoBERT toxicity inference avg. · 1.48× faster with ONNX" },
                { value: "5 services", label: "Spring Boot + Kafka + CQRS + Outbox/Saga platform" },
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
                    { label: "Education", value: "B.S. Software Engineering · HUTECH" },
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
            title: "Measured in production, not just notebooks.",
            subtitle: "Live open-source software, full microservices architecture, and low-level desktop tooling.",
            visitSite: "Visit site",
            source: "Source",
            morphix: {
                badges: ["Live · v0.1.7", "Rust · Windows & Linux", "GPL-3.0"],
                title: "Morphix — 100% offline right-click file utility",
                description:
                    "Native Rust alternative to cloud converters and 300 MB Electron apps. Integrates into Explorer, Nautilus, Dolphin, and Thunar with built-in CLI diagnostics (morphix doctor).",
                highlights: [
                    "30+ formats via FFmpeg & PDFium (WebP/AVIF, MP4/MP3, PDF→MD, 7Z LZMA2)",
                    "Non-destructive output beside original · ~24.1 MB installer, no Admin needed",
                ],
                stats: [
                    { value: "< 15 ms", label: "start" },
                    { value: "~28 MB", label: "RAM" },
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
                title: "Blur — real-time Vietnamese comment moderation",
                description:
                    "Fine-tuned PhoBERT on scraped YouTube & TikTok Vietnamese comments, exported to ONNX, and wired into a 5-service event-driven platform so moderation never blocks the feed.",
                highlights: [
                    "Async loop: Spring Boot → Kafka → FastAPI ONNX → CQRS feed projection",
                    "Transactional outbox, saga, Redis cache, Keycloak SSO, WebRTC & Gemini chat",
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
                    "REST backend with catalog, cart, concurrency-safe flash sales (zero overselling), and VNPay payments.",
            },
            coral: {
                windowTitle: "Coral DSP",
                statusBadge: "PulseAudio",
                badges: ["C++", "JUCE", "PulseAudio"],
                title: "Coral — Linux audio enhancer",
                description:
                    "Linux port of open-source FxSound (AGPL-3): PulseAudio passthrough backend, low-latency tuning & .deb packaging.",
            },
        },

        services: {
            eyebrow: "Capabilities",
            title: "Where I deliver leverage.",
            items: [
                {
                    title: "Production AI & NLP",
                    description:
                        "Fine-tuned classification, content moderation & LLM assistants served within strict latency budgets.",
                    stack: ["PyTorch", "ONNX", "FastAPI"],
                },
                {
                    title: "Event-Driven Backends",
                    description:
                        "High-consistency REST/WebSocket services with Kafka outbox/saga, Redis locks, SSO & circuit breakers.",
                    stack: ["Spring Boot", "Kafka", "Redis"],
                },
                {
                    title: "End-to-End Products & Native Tools",
                    description:
                        "Full-stack Next.js MVPs and fast cross-platform Rust desktop utilities with Docker & CI/CD.",
                    stack: ["Next.js", "Rust", "Docker"],
                },
            ],
        },

        process: {
            eyebrow: "How I Work",
            title: "Clear process, verifiable output.",
            steps: [
                {
                    tag: "Scope",
                    title: "Written spec first",
                    description: "Short discovery call → clear milestones, architecture tradeoffs, and timeline before writing code.",
                },
                {
                    tag: "Cadence",
                    title: "Weekly working demos",
                    description: "Shared repository and weekly runnable builds so you see real progress, never surprises.",
                },
                {
                    tag: "Quality",
                    title: "Benchmarked & tested",
                    description: "Latency profiling, baseline evaluation, and automated checks before anything ships.",
                },
                {
                    tag: "Handover",
                    title: "Production ready",
                    description: "Docker deploy, CI/CD pipeline, and clean documentation so your team owns the system easily.",
                },
            ],
        },

        contact: {
            eyebrow: "Contact",
            title: "Let's build something reliable.",
            description:
                "Hiring for an engineering team, scoping an AI/backend project, or collaborating on open-source software? Drop a short note — I usually reply within one business day.",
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
        },

        hero: {
            badge: "Sẵn sàng nhận dự án freelance & cơ hội kỹ sư",
            title: "Hệ thống AI & phần mềm native xây để chạy thật.",
            description:
                "Tôi là Phạm Văn Sỹ (neuro) — Kỹ sư AI tại Viện Trí tuệ Nhân tạo & Chuyển đổi số (AIDT) HUTECH. Tôi xây NLP tiếng Việt fine-tune, microservices hướng sự kiện và công cụ desktop Rust 100% offline.",
            primaryCta: "Bắt đầu dự án",
            secondaryCta: "Xem dự án",
            cvCta: "Tải CV",
            metrics: [
                { value: "< 15 ms", label: "khởi động Rust Morphix · ~28 MB RAM · 0 byte cloud" },
                { value: "24 ms", label: "suy luận PhoBERT trung bình · nhanh hơn 1.48× với ONNX" },
                { value: "5 services", label: "nền tảng Spring Boot + Kafka + CQRS + Outbox/Saga" },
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
                    { label: "Học vấn", value: "Đã tốt nghiệp KTPM · HUTECH" },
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
            title: "Đo bằng sản phẩm chạy thật, không chỉ là notebook.",
            subtitle: "Phần mềm mã nguồn mở đang chạy live, kiến trúc microservices hoàn chỉnh và công cụ desktop tối ưu cấp hệ thống.",
            visitSite: "Mở trang",
            source: "Mã nguồn",
            morphix: {
                badges: ["Đang chạy · v0.1.7", "Rust · Windows & Linux", "GPL-3.0"],
                title: "Morphix — tiện ích xử lý file 100% offline từ menu chuột phải",
                description:
                    "Giải pháp Rust native thay thế các web chuyển đổi file và app Electron nặng 300 MB. Tích hợp thẳng vào Explorer, Nautilus, Dolphin, Thunar kèm công cụ CLI (morphix doctor).",
                highlights: [
                    "Hơn 30 định dạng qua FFmpeg & PDFium (WebP/AVIF, MP4/MP3, PDF→MD, 7Z LZMA2)",
                    "Không bao giờ ghi đè file gốc · Bộ cài ~24.1 MB, không cần quyền Admin",
                ],
                stats: [
                    { value: "< 15 ms", label: "khởi động" },
                    { value: "~28 MB", label: "RAM" },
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
                title: "Blur — mạng xã hội kiểm duyệt bình luận tiếng Việt thời gian thực",
                description:
                    "Fine-tune PhoBERT trên dữ liệu bình luận YouTube & TikTok tiếng Việt, export sang ONNX và nối vào nền tảng 5 microservice hướng sự kiện để kiểm duyệt không làm chậm feed.",
                highlights: [
                    "Luồng bất đồng bộ: Spring Boot → Kafka → FastAPI ONNX → CQRS feed projection",
                    "Transactional outbox, saga, Redis cache, Keycloak SSO, WebRTC & trợ lý Gemini",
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
                    "Backend REST cho thương mại điện tử: danh mục, giỏ hàng, flash sale chống bán vượt tồn kho và thanh toán VNPay.",
            },
            coral: {
                windowTitle: "Coral DSP",
                statusBadge: "PulseAudio",
                badges: ["C++", "JUCE", "PulseAudio"],
                title: "Coral — tăng cường âm thanh cho Linux",
                description:
                    "Bản port sang Linux của FxSound mã nguồn mở (AGPL-3): backend passthrough PulseAudio, tinh chỉnh độ trễ thấp và đóng gói .deb.",
            },
        },

        services: {
            eyebrow: "Năng lực",
            title: "Nơi tôi tạo ra giá trị rõ rệt.",
            items: [
                {
                    title: "AI & NLP thực chiến",
                    description:
                        "Fine-tune phân loại văn bản, kiểm duyệt nội dung & trợ lý LLM vận hành đúng ngưỡng độ trễ cam kết.",
                    stack: ["PyTorch", "ONNX", "FastAPI"],
                },
                {
                    title: "Backend hướng sự kiện",
                    description:
                        "Dịch vụ REST/WebSocket nhất quán dưới tải cao với Kafka outbox/saga, khoá Redis, SSO & circuit breaker.",
                    stack: ["Spring Boot", "Kafka", "Redis"],
                },
                {
                    title: "Sản phẩm trọn gói & Công cụ Native",
                    description:
                        "Web MVP Next.js và ứng dụng desktop Rust đa nền tảng kèm Docker & CI/CD hoàn chỉnh.",
                    stack: ["Next.js", "Rust", "Docker"],
                },
            ],
        },

        process: {
            eyebrow: "Cách làm việc",
            title: "Quy trình rõ ràng, đầu ra kiểm chứng được.",
            steps: [
                {
                    tag: "Phạm vi",
                    title: "Chốt spec bằng văn bản",
                    description: "Trao đổi ngắn → tài liệu phạm vi, phương án kỹ thuật, các mốc bàn giao và lịch trình rõ ràng.",
                },
                {
                    tag: "Nhịp độ",
                    title: "Demo chạy được hằng tuần",
                    description: "Repo dùng chung và bản build chạy thật mỗi tuần để bạn nắm tiến độ liên tục.",
                },
                {
                    tag: "Chất lượng",
                    title: "Đo đạc & kiểm thử kỹ",
                    description: "Đo độ trễ thực tế, so với baseline và chạy kiểm tra tự động trước khi bàn giao.",
                },
                {
                    tag: "Bàn giao",
                    title: "Sẵn sàng vận hành",
                    description: "Deploy Docker, pipeline CI/CD và tài liệu đầy đủ để đội ngũ của bạn dễ tiếp quản.",
                },
            ],
        },

        contact: {
            eyebrow: "Liên hệ",
            title: "Cùng xây hệ thống chạy ổn định.",
            description:
                "Bạn đang tuyển kỹ sư cho đội ngũ, cần dựng hệ thống AI/backend hay muốn hợp tác mã nguồn mở? Gửi vài dòng ngắn gọn — tôi thường phản hồi trong một ngày làm việc.",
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
export type Translations = {
    nav: {
        work: string;
        capabilities: string;
        process: string;
        contact: string;
        cv: string;
        cta: string;
        menu: string;
        openMenu: string;
        closeMenu: string;
        language: string;
        primary: string;
    };
    hero: {
        badge: string;
        title: string;
        description: string;
        primaryCta: string;
        secondaryCta: string;
        cvCta: string;
        metrics: readonly { value: string; label: string }[];
        architecture: {
            eyebrow: string;
            steps: readonly { title: string; detail: string; tag: string; highlight: boolean }[];
        };
        stackLabel: string;
        profile: {
            name: string;
            role: string;
            photoAlt: string;
            credentials: readonly { label: string; value: string }[];
            github: string;
            linkedin: string;
            morphix: string;
        };
    };
    work: {
        eyebrow: string;
        title: string;
        subtitle: string;
        visitSite: string;
        source: string;
        morphix: {
            badges: readonly string[];
            title: string;
            description: string;
            highlights: readonly string[];
            stats: readonly { value: string; label: string }[];
            simulator: {
                windowTitle: string;
                selectLabel: string;
                selectHint: string;
                rightClickBadge: string;
                menuTitle: string;
                menuHint: string;
                doneTitle: string;
                savedPrefix: string;
                savedSuffix: string;
                files: readonly {
                    key: "image" | "video" | "doc";
                    tabLabel: string;
                    ico: string;
                    base: string;
                    name: string;
                    meta: string;
                    dotColor: string;
                    actions: readonly { label: string; ext: string; size: string; saving: string; ms: string }[];
                }[];
            };
        };
        blur: {
            windowTitle: string;
            latencyBadge: string;
            badges: readonly string[];
            title: string;
            description: string;
            highlights: readonly string[];
            stats: readonly { value: string; label: string }[];
            pauseVideo: string;
            playVideo: string;
            durationLabel: string;
        };
        ecommerce: {
            windowTitle: string;
            statusBadge: string;
            badges: readonly string[];
            title: string;
            description: string;
        };
        coral: {
            windowTitle: string;
            statusBadge: string;
            badges: readonly string[];
            title: string;
            description: string;
        };
    };
    services: {
        eyebrow: string;
        title: string;
        items: readonly { title: string; description: string; stack: readonly string[] }[];
    };
    process: {
        eyebrow: string;
        title: string;
        steps: readonly { tag: string; title: string; description: string }[];
    };
    contact: {
        eyebrow: string;
        title: string;
        description: string;
        emailLabel: string;
        cvCta: string;
        form: {
            name: string;
            namePlaceholder: string;
            email: string;
            emailPlaceholder: string;
            projectType: string;
            projectTypes: readonly string[];
            budgetAndTimeline: string;
            optionalLabel: string;
            budgets: readonly string[];
            timelines: readonly string[];
            message: string;
            messagePlaceholder: string;
            submit: string;
            sending: string;
            sent: string;
            errorLead: string;
        };
    };
    footer: {
        backToTop: string;
    };
};

// Enforce strict compile-time shape symmetry between EN and VI
const _checkEn: Translations = translations.en;
const _checkVi: Translations = translations.vi;
void _checkEn;
void _checkVi;
