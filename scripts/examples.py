"""Render standard runs directly from calculator tiers before packaging."""
import ast
import re
from bisect import bisect_right
from decimal import Decimal

PRODUCTS = {
    'zakatnye-znachki': ('закатных значков диаметром 25 мм', '25'),
    'znachki-smola': ('значков диаметром 13 мм с заливкой смолой', '13'),
    'znachki-s-lentoy': ('значков с лентой', None),
    'belye-kruzhki': ('белых кружек 330 мл', '330'),
    'cvetnye-kruzhki': ('кружек с цветной ручкой и цветной внутренней поверхностью', 'inner'),
    'kruzhki-hameleony': ('однотонных кружек-хамелеонов 330 мл', 'classic'),
    'steklyannye-kruzhki': ('кружек из матового стекла 330 мл', 'matte'),
    'sportivnye-butylki': ('спортивных бутылок 500 мл', '500'),
    'magnity': ('магнитов 50 × 50 мм', 's50'),
    'veera': ('вееров с глянцевой ламинацией', 'gloss'),
    'tarelki': ('тарелок диаметром 150 мм', 'd150'),
}


def money(value):
    return format(value, ',.0f' if value == int(value) else ',.2f').replace(',', ' ').replace('.', ',') + ' ₽'


def render(slug, html):
    if slug not in PRODUCTS:
        return html
    name, key = PRODUCTS[slug]

    def read(var):
        return ast.literal_eval(re.search(r'var ' + var + r' = (.*?);', html, re.S)[1])

    if 'var MODELS =' in html:
        model = read('MODELS')[key]
        tiers, prices = model['qty'], model['prices']
    else:
        tiers, prices = read('QTY'), read('PRICES')
        if key:
            prices = prices[key]
    if len(tiers) != len(prices) or tiers != sorted(tiers) or tiers[0] > 100:
        raise ValueError(slug)

    def cost(n):
        unit = Decimal(str(prices[bisect_right(tiers, n) - 1]))
        return f'{money(unit * n)} ({money(unit)} за штуку)'

    block = f'''<!-- examples -->
    <section class="container run-example">
      <h2>Сколько стоят 100 {name} с логотипом?</h2>
      <p>В «ПромоЗначках» тираж 100 шт. стоит <strong>{cost(100)}</strong>.
      При заказе 500 шт. стоимость составит <strong>{cost(500)}</strong>.</p>
      <p>Расчёт для одного макета при стандартном сроке, без дополнительных услуг и доставки.
      <a href="#calc">Рассчитать свой тираж</a></p>
    </section>
    <!-- /examples -->'''
    marker = '<section class="pp-calc" id="calc">'
    if '<!-- examples -->' in html:
        return re.sub('<!-- examples -->.*?<!-- /examples -->', block, html, count=1, flags=re.S)
    if html.count(marker) != 1:
        raise ValueError(slug)
    return html.replace(marker, block + '\n    ' + marker)
