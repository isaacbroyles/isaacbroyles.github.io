# frozen_string_literal: true

# Make every link that leaves the site behave the same way, so posts don't need
# `{:target="_blank"}`. Runs on the rendered HTML, so it covers post bodies,
# pages, layouts, and includes. Existing `rel` values (e.g. `me`) are kept.
module ExternalLinks
  # Set to false to open external links in the same tab.
  NEW_TAB = true

  ANCHOR = /<a\s(?:[^>"']|"[^"]*"|'[^']*')*>/i.freeze
  HREF = /\shref\s*=\s*(["'])(.*?)\1/im.freeze
  REL = /\srel\s*=\s*(["'])(.*?)\1/im.freeze
  TARGET = /\starget\s*=/i.freeze
  HOST = %r{\A\s*(?:https?:)?//(?:[^/?#@]*@)?([^/?#:]+)}i.freeze

  module_function

  # Lowercased host without "www.", or nil for relative, mailto:, etc.
  def host(url)
    url.to_s[HOST, 1]&.downcase&.delete_prefix("www.")
  end

  def process(html, site_host)
    html.gsub(ANCHOR) do |tag|
      link_host = host(tag[HREF, 2])
      link_host && link_host != site_host ? decorate(tag) : tag
    end
  end

  def decorate(tag)
    return tag unless NEW_TAB

    rel = tag[REL, 2].to_s.split
    rel |= ["noopener"]
    rel_attr = %( rel="#{rel.join(' ')}")
    tag = tag.match?(REL) ? tag.sub(REL) { rel_attr } : tag.sub(/\s*>\z/) { "#{rel_attr}>" }
    tag.match?(TARGET) ? tag : tag.sub(/\s*>\z/) { %( target="_blank">) }
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |doc|
  next unless doc.output_ext == ".html"

  doc.output = ExternalLinks.process(doc.output, ExternalLinks.host(doc.site.config["url"]))
end
