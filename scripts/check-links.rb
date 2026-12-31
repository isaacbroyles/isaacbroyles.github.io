# Runs html-proofer with the same arguments as its own command, for
# .github/workflows/link-check.yml:
#
#   bundle exec ruby scripts/check-links.rb ./_site [htmlproofer options]
#
# Some sites say a page is UTF-8 but send bytes that aren't. html-proofer strips
# NUL characters from every response, and Ruby raises on that text, which ended
# the whole check at the first such page. This repairs the text first. The
# callback runs before html-proofer reads the response.
require "html-proofer"

Typhoeus.on_complete do |response|
  body = response.body
  next if body.valid_encoding? && body.encoding.ascii_compatible?

  body.encode!(Encoding::UTF_8, invalid: :replace, undef: :replace)
rescue EncodingError
  body.force_encoding(Encoding::UTF_8).scrub!
end

load Gem.bin_path("html-proofer", "htmlproofer")
