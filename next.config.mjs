export default {
  // old /t/<id> links
  async redirects() {
    return [{ source: "/t/:id", destination: "/:id", permanent: true }];
  },
};
