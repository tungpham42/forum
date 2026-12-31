export default {
  async redirects() {
    return [
      // old /t/<id> links
      { source: "/t/:id", destination: "/:id", permanent: true },
      // old English URLs
      { source: "/new", destination: "/dang-bai", permanent: true },
      { source: "/login", destination: "/dang-nhap", permanent: true },
      { source: "/admin", destination: "/quan-tri", permanent: true },
      { source: "/admin/appearance", destination: "/quan-tri/giao-dien", permanent: true },
      { source: "/admin/categories", destination: "/quan-tri/chuyen-muc", permanent: true },
      { source: "/admin/reports", destination: "/quan-tri/bao-cao", permanent: true },
      { source: "/admin/settings", destination: "/quan-tri/cai-dat", permanent: true },
      { source: "/admin/threads", destination: "/quan-tri/chu-de", permanent: true },
      { source: "/admin/users", destination: "/quan-tri/nguoi-dung", permanent: true },
    ];
  },
};
