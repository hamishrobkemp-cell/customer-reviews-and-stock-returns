# Customer Reviews & Stock Returns

**Can better reviews help pick stocks?** A historical study of 29 footwear and apparel companies by Hamish Kemp, Northeastern University. Research in progress, December 2026.

**[Download Dashboard.zip](./Dashboard.zip?raw=true)** · On a computer, unzip it and open **Open dashboard.html** in your browser. If GitHub shows the file page, choose **Download raw file**. The chart, company forecasts and margin exercise work offline. No login, installation or API key is needed. The source links need internet access.

![Dashboard showing $100 in the most improved companies versus an S&P 500 tracking fund](Preview.png)

Try **All peers**, then **Try without Lands’ End**. Visit **Forecasts** for Nike’s three-month estimate, and **Margins** to see what it would have taken for Delta Apparel to break even.

## What changed my mind

A runner who gets two months out of a new pair of shoes may switch brands. I wanted to see whether enough comments like that would tell me something about a company before its stock moved.

I scored 2,033,979 review titles across ten test quarters, excluding the earlier titles used to establish the comparison periods. Every quarter I equally weighted the highest 25% of companies by change in tone, rounding down. I waited one month after each review quarter, then measured price changes for three months. From April 2021 through October 2023 the results depended on the benchmark.

| Top group compared with | Average quarterly gap | Ending value of $100 in the comparison group |
|---|---:|---:|
| SPY, an S&P 500 tracking fund | −2.69 points | $100.22 |
| All eligible stocks, including the top group | +1.43 points | $64.27 |
| All eligible stocks after excluding Lands’ End from both sides | +0.34 points | See the dashboard |

The top group finished at **$74.15**. It beat the peer group in **7 of 10 quarters** and SPY in **3 of 10**. Averages measure individual quarters. Ending values compound. The peer group itself lagged SPY by 4.12 points per quarter. I would check the business and its costs before treating reviews as a reason to buy.

## What could an analyst have checked?

At the April 28, 2023 decision, Delta Apparel’s [February filing](https://www.sec.gov/Archives/edgar/data/1101396/000156276223000041/dla-20221231.htm) showed sales down 3.1% year over year while inventory value rose 41.4%, from [$183.058 million](https://www.sec.gov/Archives/edgar/data/1101396/000143774922002740/dla20220124_10q.htm) to $258.891 million. That raised a question about unsold goods versus higher costs per item. Inventory was an additional case check, outside the forecast model. The next quarterly report came in May. In the margin exercise, changing sales first and margin second attributes 69% of the gross profit decline to narrower margins.

## What about individual stocks?

| Three-month return estimate | Mean absolute error over the same 259 cases |
|---|---:|
| Unchanged price | 14.58 percentage points |
| Company, sales growth and past stock and SPY returns | 21.46 |
| Add star change and title count | 21.64 |
| Add change in language | 21.58 |

The words improved the preceding model by only 0.06 points. The simplest forecast won. An unchanged price is a benchmark, not an instruction to invest.

I refit a ridge regression at each date, using only earlier outcomes whose supporting fund reports had been filed. Standardisation uses the training cases. The fixed penalty is 100. The three-month stock and SPY inputs end a quarter early to allow filing time. Sales must have been filed earlier and the reported quarter must have ended in the prior 185 days. Twelve of 271 stock observations lacked the full inputs. The regressions use company indicators, year-over-year sales growth, earlier stock and SPY returns, then changes in stars and the log title count, then the change in tone.

## Check the calculations

With Python 3.11 or later in a fresh virtual environment, run the commands below. No online data feed is required after installing the packages.

```sh
python -m pip install -r requirements.txt
python verify.py
```

- [study.json](study.json) contains company-level aggregates for four training periods and ten test periods. The verifier recomputes returns from the marks, checks filing dates, refits all forecasts, reconstructs the portfolios and excludes each company in turn. It starts from the aggregate panel. The original review texts and classifier training archive are excluded.
- [marks.csv](marks.csv) gives each consensus value, registrant count, agreement count, last included filing date and one example EDGAR filing with series, holding value in USD and number of shares. Divide value by shares for that example. Individual reports can differ from the median. Study identifiers GAP and VSXY correspond to the period symbols GPS and VSCO.
- To rebuild the interactive HTML from React source, run `npm ci` and `npm run build` with Node 22 or later. The ZIP already includes the compiled dashboard and third-party notices.

## Sources and limitations

- [Shunyao Jin’s original article](https://onlinelibrary.wiley.com/doi/10.1111/jbfa.12680) motivated this smaller adaptation. Jin used human labels. My classifier learned from star ratings attached to pre-2017 review titles. I compared the latest quarter with the pooled prior four quarters, counting each title equally. The model can confuse delivery issues and product quality.
- [UC San Diego, Amazon Reviews 2023](https://amazon-reviews-2023.github.io/). I matched store names to parent companies by date and required 30 titles covering three months and five products, no single product above 40%, and 120 titles across the prior four quarters. Brand coverage and the hand-built universe can bias results. Reviews are historical and cover only part of each business.
- [SEC Form N-PORT](https://www.sec.gov/data-research/sec-markets-data/form-n-port-data-sets) and [SEC company filings](https://www.sec.gov/search-filings/edgar-application-programming-interfaces). I used long, unrestricted level 1 USD shares on the last trading or calendar day of the month, filed within 75 days. I took the median share value within each registrant, then across registrants. At least three registrants and two-thirds agreement within $0.02 or 0.1%, whichever is larger, were required. Funds can rely on the same pricing service. Per-share values are historical estimates and can differ from official closing prices. Filings came later and serve as retrospective outcomes. No dividends or trading costs are included. [SPY](https://www.ssga.com/us/en/individual/etfs/state-street-spdr-sp-500-etf-trust-spy) can differ from its index.
- [Delta Apparel quarterly filing](https://www.sec.gov/Archives/edgar/data/1101396/000110139623000005/dla-20230401.htm) and [earnings release](https://www.sec.gov/Archives/edgar/data/1101396/000143774923012563/ex_510887.htm). I chose this example in hindsight. The exercise separates sales and margin arithmetically. The review and operating periods overlap.

I had examined these dates in an earlier study. Ten quarters and a narrow industry sample do not establish a repeatable investment advantage. This is historical research with no current recommendation. Next I plan to check whether dated analyst estimates are available to test earnings surprises.
