import struct
import subprocess
import os

def parse_mp4_track_perfect(data):
    # 1. avcC
    avcc_pos = data.find(b'avcC')
    pos = avcc_pos + 4
    num_sps = data[pos+5] & 0x1F
    pos += 6
    sps_list = []
    for _ in range(num_sps):
        sps_len = struct.unpack('>H', data[pos:pos+2])[0]
        pos += 2
        sps_list.append(data[pos:pos+sps_len])
        pos += sps_len
    num_pps = data[pos]
    pos += 1
    pps_list = []
    for _ in range(num_pps):
        pps_len = struct.unpack('>H', data[pos:pos+2])[0]
        pos += 2
        pps_list.append(data[pos:pos+pps_len])
        pos += pps_len

    # 2. trak vide
    trak_pos = []
    idx = 0
    while True:
        idx = data.find(b'trak', idx)
        if idx == -1:
            break
        trak_pos.append(idx - 4)
        idx += 4

    for p in trak_pos:
        trak_size = struct.unpack('>I', data[p:p+4])[0]
        tdata = data[p:p+trak_size]
        hdlr = tdata.find(b'hdlr')
        if hdlr != -1 and tdata[hdlr+12:hdlr+16] == b'vide':
            # stsz
            stsz = tdata.find(b'stsz')
            pos = stsz + 8
            sample_size, num_samples = struct.unpack('>II', tdata[pos:pos+8])
            pos += 8
            sample_sizes = [struct.unpack('>I', tdata[pos+i*4:pos+(i+1)*4])[0] for i in range(num_samples)]
            
            # stco
            stco = tdata.find(b'stco')
            pos = stco + 8
            num_chunks = struct.unpack('>I', tdata[pos:pos+4])[0]
            pos += 4
            chunk_offsets = [struct.unpack('>I', tdata[pos+i*4:pos+(i+1)*4])[0] for i in range(num_chunks)]
            
            # Extract samples searching around chunk offset
            samples = []
            cur_search_pos = 48
            for i, sz in enumerate(sample_sizes):
                # Search for NAL length (sz - 4) or first sub-nal
                # For Sample 0 (has SEI 687 + IDR), it starts at cur_search_pos
                if i == 0:
                    samples.append(data[48:48+sz])
                    cur_search_pos = 48 + sz
                elif i == 1:
                    samples.append(data[cur_search_pos:cur_search_pos+sz])
                    cur_search_pos += sz
                else:
                    # Search for length prefix sz - 4
                    target = struct.pack('>I', sz - 4)
                    idx = data.find(target, cur_search_pos)
                    if idx != -1 and idx < cur_search_pos + 1000:
                        samples.append(data[idx:idx+sz])
                        cur_search_pos = idx + sz
                    else:
                        # Fallback to chunk offset
                        c_idx = i - 1
                        off = chunk_offsets[c_idx] + 365
                        samples.append(data[off:off+sz])
                        cur_search_pos = off + sz
            
            return sps_list, pps_list, samples

def write_annexb(sps_list, pps_list, samples, out_path):
    with open(out_path, 'wb') as out:
        for sps in sps_list:
            out.write(b'\x00\x00\x00\x01' + sps)
        for pps in pps_list:
            out.write(b'\x00\x00\x00\x01' + pps)
        for s in samples:
            pos = 0
            while pos < len(s) - 4:
                nal_len = struct.unpack('>I', s[pos:pos+4])[0]
                if nal_len == 0 or pos + 4 + nal_len > len(s):
                    # Single nal unit
                    out.write(b'\x00\x00\x00\x01' + s[pos+4:])
                    break
                nal = s[pos+4:pos+4+nal_len]
                out.write(b'\x00\x00\x00\x01' + nal)
                pos += 4 + nal_len
    print(f'Wrote {len(samples)} frames to {out_path}')

with open('content/14_etymology_maodun/chunks/p1_test.mp4', 'rb') as f:
    d1 = f.read()
with open('content/14_etymology_maodun/chunks/p2_test.mp4', 'rb') as f:
    d2 = f.read()

sps1, pps1, smp1 = parse_mp4_track_perfect(d1)
sps2, pps2, smp2 = parse_mp4_track_perfect(d2)

write_annexb(sps1, pps1, smp1, 'content/14_etymology_maodun/chunks/part1_final_annexb.h264')
write_annexb(sps2, pps2, smp2, 'content/14_etymology_maodun/chunks/part2_final_annexb.h264')
