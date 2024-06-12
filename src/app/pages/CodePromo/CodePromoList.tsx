// Imports
import React, {useEffect, useState} from 'react'
import {Link} from 'react-router-dom'
import {KTSVG} from '../../../_metronic/helpers'
import {apiUrl} from '../../helpers/Helpers'
import {CodePromoProps, VariantUrlParams} from '../../helpers/Props'
import {deleteNotify, frCustomeErrorNotify, notify, TruncateText} from '@mbs-dev/react-helpers'
import useApiRequest from '@mbs-dev/api-request'
import axios from 'axios'
import { Pagination } from '@mui/material'
import LoadingScreen from '../../components/Loading/LoadingScreen'

// CodePromoList Component
const CodePromoList: React.FC = () => {


  const [isFilter, setIsFilter] = useState(false)
  const [totalItems, setTotalItems] = useState(0)
  const [filterCurrentPage, setFilterCurrentPage] = useState(1)
  const [filterTotalPages, setFilterTotalPages] = useState(1)

  const [variants, setVariants] = useState<CodePromoProps[]>([])
  const {apiRequest} = useApiRequest()
  const [isLoadingData, setIsLoadingData] = useState(false)
  const storedUrl = localStorage.getItem('lastVarResponseUrl')
  const storedParams = localStorage.getItem('varParams')
  let urlParams: VariantUrlParams | undefined
  if (storedParams) {
    urlParams = JSON.parse(storedParams)
  }
  const [productTitle, setProductTitle] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchData()
  }, [currentPage, productTitle]) // Added productTitle dependency

  const fetchData = async () => {
    try {
      setIsLoadingData(true)
      const response = await axios.get(`${apiUrl}/variants.jsonld`, {
        params: {
          'product.title': productTitle || null,
          page: currentPage,
          itemsPerPage: 10,
        },
        headers: {
          Accept: 'application/ld+json',
        },
      })
      if (response.status === 200) {
        setVariants(response.data['hydra:member'])
        setTotalPages(Math.ceil(response.data['hydra:totalItems'] / 10))
        setIsLoadingData(false)
      } else {
        notify.frCustomeErrorNotify()
        setIsLoadingData(false)
      }
    } catch (error) {
      frCustomeErrorNotify()
      setIsLoadingData(false)
    }
  }

  const handleDeleteCodePromo = async (codepromoId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/variants/${codepromoId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        deleteNotify('Variant')
        fetchData()
      }
    } catch (error) {
      frCustomeErrorNotify()
    }
  }

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value)
    localStorage.setItem('storedVarPage', String(value))
  }

  return (
    <div className='card'>
      <div className='card-header border-0 pt-5'>
        <h3 className='card-title align-items-start flex-column'>
          <span className='card-label fw-bold fs-3 mb-1'>Liste Des Variantes</span>
        </h3>
        <div className='card-toolbar'>
          <Link to='/variant/add-variant' className='btn btn-sm btn-light-primary b'>
            <KTSVG path='/media/icons/duotune/arrows/arr075.svg' className='svg-icon-2' />
            Nouveau Variant
          </Link>
        </div>
      </div>
      <div className='card-body py-3'>
        {isLoadingData ? (
          <LoadingScreen />
        ) : (
          <div className='table-responsive'>
            <table className='table align-middle gs-0 gy-4'>
              <thead>
                <tr className='fw-bold text-muted bg-light'>
                  <th className='ps-4 min-w-125px rounded-start'>Label</th>
                  <th className='min-w-200px'>Product</th>
                  <th className='min-w-200px'>Purchase Price TTC</th>
                  <th className='min-w-200px'>Purchase Price HT</th>
                  <th className='ps-4 min-w-125px'>Price Kg</th>
                  <th className='min-w-100px text-end rounded-end pe-5'>Action</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className='text-dark text-primary d-block mb-1 fs-6'>{item.label}g</span>
                    </td>
                    <td>
                      <span className='text-dark text-primary d-block mb-1 fs-6'>
                        {<TruncateText text={item.product.title} maxLength={40} />}
                      </span>
                    </td>
                    <td>
                      <span className='text-primary fw-bold d-block mb-1 fs-6'>
                        {item.purchasePriceTTC + '€'}
                      </span>
                    </td>
                    <td>
                      <span className='text-success fw-bold d-block mb-1 fs-6'>
                        {item.purchasePriceHT + '€'}
                      </span>
                    </td>
 
                    <td>
                      <span className='text-info fw-bold d-block mb-1 fs-6'>
                        {item.sellingPrice + '€'}
                      </span>
                    </td>
                    <td className='text-end'>
                      <Link
                        to={`/variant/update-variant/${item.id}`}
                        className='btn btn-icon btn-light-primary btn-sm me-3'
                      >
                        <i className='bi bi-pen-fill fs-4'></i>
                      </Link>
                      <button
                        onClick={() => handleDeleteCodePromo(item.id)}
                        className='btn btn-icon btn-light-danger btn-sm'
                      >
                        <i className='bi bi-trash-fill fs-4'></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {
            <Pagination
              count={totalPages}
              page={currentPage}
              color='primary'
              onChange={handlePageChange}
              className='d-flex justify-content-center'
            />
        }
    </div>
  )
}

export default CodePromoList
