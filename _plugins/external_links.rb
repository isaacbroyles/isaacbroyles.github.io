# frozen_string_literal: true

# Make every link that leaves the site behave the same way, so posts don't need
# `{:target="_blank"}`. Runs on the rendered HTML, so it covers post bodies,
# pages, layouts, and includes. Existing `rel` values (e.g. `me`) are kept.
# Affiliate links also get `rel="sponsored"`.
module ExternalLinks
  # Set to false to open external links in the same tab.
  NEW_TAB = true

  # Hosts where every link is an affiliate link.
  AFFILIATE_HOSTS = ["amzn.to", "prf.hn"].freeze
  # Amazon store links are affiliate links only when they carry an Associates tag.
  AMAZON_HOST = /(?:\A|\.)amazon\.com\z/.freeze
  AMAZON_TAG = /[?&;]tag=/.freeze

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

  def affiliate?(link_host, href)
    AFFILIATE_HOSTS.include?(link_host) || (link_host.match?(AMAZON_HOST) && href.match?(AMAZON_TAG))
  end

  def process(html, site_host)
    html.gsub(ANCHOR) do |tag|
      href = tag[HREF, 2]
      link_host = host(href)
      link_host && link_host != site_host ? decorate(tag, affiliate?(link_host, href)) : tag
    end
  end

  def decorate(tag, sponsored)
    values = []
    values << "noopener" if NEW_TAB
    values << "sponsored" if sponsored
    return tag if values.empty?

    rel = tag[REL, 2].to_s.split | values
    rel_attr = %( rel="#{rel.join(' ')}")
    tag = tag.match?(REL) ? tag.sub(REL) { rel_attr } : tag.sub(/\s*>\z/) { "#{rel_attr}>" }
    !NEW_TAB || tag.match?(TARGET) ? tag : tag.sub(/\s*>\z/) { %( target="_blank">) }
  end
end

Jekyll::Hooks.register [:pages, :documents], :post_render do |doc|
  next unless doc.output_ext == ".html"

  doc.output = ExternalLinks.process(doc.output, ExternalLinks.host(doc.site.config["url"]))
end
