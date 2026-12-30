# 64 emoji fit in a memo. 65 do not.

The chain limit in this lab is `256` UTF-8 bytes. One emoji is `4` bytes and `2` JavaScript characters.

| Memo | JavaScript length | UTF-8 bytes | Transfer |
| --- | --- | --- | --- |
| `64` emoji | `128` | `256` | accepted |
| `65` emoji | `130` | `260` | refused |

`256` is still inside the limit. `260` is past it. The JavaScript length is not the number the checker uses.

This file does not send a transfer.
